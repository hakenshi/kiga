import { beforeEach, describe, expect, mock, test } from "bun:test";
import { ObjectId } from "mongodb";
import { NextRequest } from "next/server";

type StoredObject = { body: Uint8Array; contentType: string };
const bucketObjects = new Map<string, StoredObject>();
let failNextUpload = false;

mock.module("@/lib/s3", () => ({
  uploadToBucket: async (
    key: string,
    body: Uint8Array,
    contentType: string,
  ) => {
    if (failNextUpload) {
      failNextUpload = false;
      throw new Error("Simulated S3 upload failure");
    }
    bucketObjects.set(key, { body: new Uint8Array(body), contentType });
  },
  getFromBucket: async (key: string) => {
    const item = bucketObjects.get(key);
    if (!item) throw new Error(`Objeto não encontrado no bucket: ${key}`);
    return { body: new Uint8Array(item.body), contentType: item.contentType };
  },
  deleteFromBucket: async (key: string) => {
    bucketObjects.delete(key);
  },
}));

const {
  decryptBackupPassword,
  encryptBackupPassword,
  verifyBackupPassword,
} = await import("@/lib/crypto/backup-password");
const { backupsCollection, patientsCollection } = await import(
  "@/lib/mongo/collections"
);
const { GET: listBackups, POST: uploadBackup } = await import(
  "@/app/api/backup/route"
);
const { POST: authorizeRestore } = await import(
  "@/app/api/backup/[id]/restore/route"
);
const { POST: downloadBackupFile } = await import(
  "@/app/api/backup/[id]/file/route"
);
const { POST: downloadBackupImage } = await import(
  "@/app/api/backup/[id]/images/[index]/route"
);

function buildBackupFormData(
  overrides: {
    userName?: string;
    password?: string;
    firstName?: string;
    secondName?: string;
    birthDate?: string;
    gender?: string;
    dbBytes?: Uint8Array;
    images?: { name: string; type: string; bytes: Uint8Array; localPath: string }[];
  } = {},
) {
  const form = new FormData();
  const dbBytes =
    overrides.dbBytes ?? new TextEncoder().encode("SQLCipher-encrypted-db-bytes");
  form.append(
    "file",
    new File([Buffer.from(dbBytes)], "kiga-backup.db", {
      type: "application/octet-stream",
    }),
  );
  form.append("password", overrides.password ?? "senha-super-segura");
  form.append("firstName", overrides.firstName ?? "Maria");
  form.append("secondName", overrides.secondName ?? "Oliveira");
  form.append("userName", overrides.userName ?? "maria.oliveira");
  form.append("birthDate", overrides.birthDate ?? "1995-04-12T00:00:00.000Z");
  form.append("gender", overrides.gender ?? "female");

  for (const img of overrides.images ?? []) {
    form.append(
      "images",
      new File([Buffer.from(img.bytes)], img.name, { type: img.type }),
    );
    form.append("imageLocalPaths", img.localPath);
  }

  return form;
}

function makeJsonRequest(url: string, body: unknown) {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(async () => {
  bucketObjects.clear();
  failNextUpload = false;
  await backupsCollection.deleteMany({});
  await patientsCollection.deleteMany({});
});

describe("criptografia de senha do backup (AES-256-GCM)", () => {
  test("criptografa com IV aleatório, descriptografa e valida corretamente", () => {
    const enc1 = encryptBackupPassword("segredo-123");
    const enc2 = encryptBackupPassword("segredo-123");

    expect(enc1.ciphertext).not.toBe("segredo-123");
    expect(enc1.iv).not.toBe(enc2.iv);
    expect(decryptBackupPassword(enc1)).toBe("segredo-123");
    expect(verifyBackupPassword("segredo-123", enc1)).toBe(true);
    expect(verifyBackupPassword("errada-123", enc1)).toBe(false);
  });

  test("rejeita ciphertext adulterado", () => {
    const enc = encryptBackupPassword("segredo-123");
    const tampered = {
      ...enc,
      ciphertext:
        (enc.ciphertext[0] === "a" ? "b" : "a") + enc.ciphertext.slice(1),
    };
    expect(() => decryptBackupPassword(tampered)).toThrow();
  });
});

describe("API /api/backup (upload, listagem e restore)", () => {
  test("rejeita payloads inválidos com 400", async () => {
    const emptyForm = new FormData();
    const missingFileRes = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: emptyForm,
      }),
    );
    expect(missingFileRes.status).toBe(400);

    const shortPwdRes = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: buildBackupFormData({ password: "123" }),
      }),
    );
    expect(shortPwdRes.status).toBe(400);

    const mismatched = buildBackupFormData();
    mismatched.append("imageLocalPaths", "file:///orphan.jpg");
    const mismatchRes = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: mismatched,
      }),
    );
    expect(mismatchRes.status).toBe(400);
  });

  test("faz upsert do paciente, sobe .db + imagens no bucket e salva senha criptografada no Mongo", async () => {
    const dbBytes = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]);
    const avatarBytes = new Uint8Array([255, 216, 255, 224]);
    const noteImgBytes = new Uint8Array([137, 80, 78, 71]);

    const res = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: buildBackupFormData({
          dbBytes,
          images: [
            {
              name: "avatar.jpg",
              type: "image/jpeg",
              bytes: avatarBytes,
              localPath: "file:///data/user/0/kiga/avatar.jpg",
            },
            {
              name: "foto.png",
              type: "image/png",
              bytes: noteImgBytes,
              localPath: "file:///data/user/0/kiga/notes/foto.png",
            },
          ],
        }),
      }),
    );

    expect(res.status).toBe(201);
    const body = (await res.json()) as {
      id: string;
      filePath: string;
      images: { local_path: string; path: string }[];
      createdAt: string;
    };

    expect(body.images).toHaveLength(2);
    expect(body.images[0]?.local_path).toBe(
      "file:///data/user/0/kiga/avatar.jpg",
    );
    expect(body.images[0]?.path).toEndWith(".jpg");
    expect(body.images[1]?.local_path).toBe(
      "file:///data/user/0/kiga/notes/foto.png",
    );
    expect(body.images[1]?.path).toEndWith(".png");

    // 1 arquivo .db + 2 imagens no bucket
    expect(bucketObjects.size).toBe(3);
    expect(bucketObjects.get(body.filePath)?.body).toEqual(dbBytes);
    expect(bucketObjects.get(body.images[0]!.path)?.body).toEqual(avatarBytes);
    expect(bucketObjects.get(body.images[1]!.path)?.body).toEqual(noteImgBytes);

    // Paciente e backup persistidos no Mongo com senha criptografada
    const patient = await patientsCollection.findOne({
      userName: "maria.oliveira",
    });
    expect(patient).not.toBeNull();
    expect(patient?.firstName).toBe("Maria");

    const savedBackup = await backupsCollection.findOne({
      _id: ObjectId.createFromHexString(body.id),
    });
    expect(savedBackup).not.toBeNull();
    expect(savedBackup?.patientId.equals(patient!._id)).toBe(true);
    expect(savedBackup?.filePath).toBe(body.filePath);
    expect(savedBackup?.password.ciphertext).not.toBe("senha-super-segura");
    expect(decryptBackupPassword(savedBackup!.password)).toBe(
      "senha-super-segura",
    );
    expect(savedBackup?.images).toEqual(body.images);
  });

  test("mantém histórico de backups sem duplicar paciente e lista do mais recente ao mais antigo", async () => {
    const res1 = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: buildBackupFormData({ firstName: "Maria", password: "senha-1111" }),
      }),
    );
    expect(res1.status).toBe(201);
    const b1 = (await res1.json()) as { id: string };

    await new Promise((r) => setTimeout(r, 15));

    const res2 = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: buildBackupFormData({
          firstName: "Maria Clara",
          password: "senha-2222",
        }),
      }),
    );
    expect(res2.status).toBe(201);
    const b2 = (await res2.json()) as { id: string };

    expect(
      await patientsCollection.countDocuments({ userName: "maria.oliveira" }),
    ).toBe(1);
    const patient = await patientsCollection.findOne({
      userName: "maria.oliveira",
    });
    expect(patient?.firstName).toBe("Maria Clara");

    const listRes = await listBackups(
      new NextRequest(
        "http://localhost:3000/api/backup?userName=maria.oliveira",
      ),
    );
    expect(listRes.status).toBe(200);
    const listed = (await listRes.json()) as {
      backups: { id: string; password?: unknown }[];
    };
    expect(listed.backups.map((b) => b.id)).toEqual([b2.id, b1.id]);
    expect(listed.backups[0]?.password).toBeUndefined();
  });

  test("restore valida senha/dono e entrega o .db e as imagens com local_path + path", async () => {
    const dbBytes = new Uint8Array([10, 20, 30, 40]);
    const imgBytes = new Uint8Array([99, 98, 97]);

    const uploadRes = await uploadBackup(
      new NextRequest("http://localhost:3000/api/backup", {
        method: "POST",
        body: buildBackupFormData({
          password: "minha-senha-secreta",
          dbBytes,
          images: [
            {
              name: "capa.webp",
              type: "image/webp",
              bytes: imgBytes,
              localPath: "file:///device/banner/capa.webp",
            },
          ],
        }),
      }),
    );
    const created = (await uploadRes.json()) as {
      id: string;
      filePath: string;
      images: { local_path: string; path: string }[];
    };

    // Senha errada -> 401
    const wrongPassRes = await authorizeRestore(
      makeJsonRequest(
        `http://localhost:3000/api/backup/${created.id}/restore`,
        {
          userName: "maria.oliveira",
          password: "senha-errada",
        },
      ),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(wrongPassRes.status).toBe(401);

    // Outro usuário -> 404
    const wrongUserRes = await authorizeRestore(
      makeJsonRequest(
        `http://localhost:3000/api/backup/${created.id}/restore`,
        {
          userName: "intruso",
          password: "minha-senha-secreta",
        },
      ),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(wrongUserRes.status).toBe(404);

    // Manifesto autorizado -> 200
    const manifestRes = await authorizeRestore(
      makeJsonRequest(
        `http://localhost:3000/api/backup/${created.id}/restore`,
        {
          userName: "maria.oliveira",
          password: "minha-senha-secreta",
        },
      ),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(manifestRes.status).toBe(200);
    const manifest = (await manifestRes.json()) as {
      id: string;
      filePath: string;
      images: { index: number; local_path: string; path: string }[];
    };
    expect(manifest.id).toBe(created.id);
    expect(manifest.filePath).toBe(created.filePath);
    expect(manifest.images).toEqual([
      {
        index: 0,
        local_path: "file:///device/banner/capa.webp",
        path: created.images[0]!.path,
      },
    ]);

    // Download do .db -> bytes idênticos
    const fileRes = await downloadBackupFile(
      makeJsonRequest(`http://localhost:3000/api/backup/${created.id}/file`, {
        userName: "maria.oliveira",
        password: "minha-senha-secreta",
      }),
      { params: Promise.resolve({ id: created.id }) },
    );
    expect(fileRes.status).toBe(200);
    expect(new Uint8Array(await fileRes.arrayBuffer())).toEqual(dbBytes);

    // Download da imagem 0 -> bytes idênticos e Content-Type preservado
    const imgRes = await downloadBackupImage(
      makeJsonRequest(
        `http://localhost:3000/api/backup/${created.id}/images/0`,
        {
          userName: "maria.oliveira",
          password: "minha-senha-secreta",
        },
      ),
      { params: Promise.resolve({ id: created.id, index: "0" }) },
    );
    expect(imgRes.status).toBe(200);
    expect(imgRes.headers.get("Content-Type")).toBe("image/webp");
    expect(new Uint8Array(await imgRes.arrayBuffer())).toEqual(imgBytes);

    // Índice fora do limite -> 404
    const oobRes = await downloadBackupImage(
      makeJsonRequest(
        `http://localhost:3000/api/backup/${created.id}/images/5`,
        {
          userName: "maria.oliveira",
          password: "minha-senha-secreta",
        },
      ),
      { params: Promise.resolve({ id: created.id, index: "5" }) },
    );
    expect(oobRes.status).toBe(404);
  });

  test("faz rollback dos objetos já enviados ao bucket se falhar no meio do upload", async () => {
    const form = buildBackupFormData({
      images: [
        {
          name: "img1.jpg",
          type: "image/jpeg",
          bytes: new Uint8Array([1, 2, 3]),
          localPath: "file:///img1.jpg",
        },
      ],
    });

    // Primeiro upload (.db) funciona; vamos simular falha na imagem usando um mock no upload
    const originalSet = bucketObjects.set.bind(bucketObjects);
    let uploadCalls = 0;
    bucketObjects.set = ((key: string, value: StoredObject) => {
      uploadCalls += 1;
      if (uploadCalls === 2) {
        failNextUpload = true;
      }
      return originalSet(key, value);
    }) as typeof bucketObjects.set;

    // Adiciona 2 imagens: 1a passa, 2a dispara failNextUpload e deve limpar tudo
    form.append(
      "images",
      new File([new Uint8Array([4, 5, 6])], "img2.jpg", { type: "image/jpeg" }),
    );
    form.append("imageLocalPaths", "file:///img2.jpg");

    await expect(
      uploadBackup(
        new NextRequest("http://localhost:3000/api/backup", {
          method: "POST",
          body: form,
        }),
      ),
    ).rejects.toThrow("Simulated S3 upload failure");

    bucketObjects.set = originalSet;

    // Nenhum arquivo órfão no bucket nem documento parcial no Mongo
    expect(bucketObjects.size).toBe(0);
    expect(await backupsCollection.countDocuments({})).toBe(0);
  });
});
