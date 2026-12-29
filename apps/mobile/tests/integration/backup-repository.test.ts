import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { MutationObserver, type QueryClient } from "@tanstack/react-query";
import { noteImages, notes, profileImages } from "../../src/lib/db/schema";
import { ProviderException } from "../../src/lib/exceptions/provider/index.exception";
import { ValidationException } from "../../src/lib/exceptions/validation/index.exception";
import { createQueryClient } from "../../src/lib/query-client";
import { backupMutations } from "../../src/queries/backup/mutations";
import { BackupRepository } from "../../src/repositories/backup-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase, testDb } from "../helpers/database";
import {
  dbBackupHooks,
  registerContentUri,
  resetTestFilesystem,
  sharingCalls,
  TestFile,
  TestPaths,
} from "../helpers/filesystem";
import { seedAppearance, seedUsers } from "../helpers/seed";

let client: QueryClient;
let owner: User;
const originalFetch = globalThis.fetch;
const originalApiUrl = process.env.EXPO_PUBLIC_API_URL;

beforeEach(() => {
  resetDatabase();
  resetTestFilesystem();
  sharingCalls.length = 0;
  seedAppearance();
  const seeded = seedUsers();
  owner = seeded.owner;
  client = createQueryClient();
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
  process.env.EXPO_PUBLIC_API_URL = "http://backup.test:3000";

  dbBackupHooks.exportDb = async (path: string, password: string) => {
    const out = new TestFile(path);
    out.write(new TextEncoder().encode(`encrypted:${password}`));
  };
  dbBackupHooks.restoreDb = async () => {};
});

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalApiUrl === undefined) {
    delete process.env.EXPO_PUBLIC_API_URL;
  } else {
    process.env.EXPO_PUBLIC_API_URL = originalApiUrl;
  }
  client.clear();
  useToastStore.getState().dismiss();
  useAuthStore.getState().logout();
});

describe("BackupRepository e backupMutations", () => {
  test("create valida senha mínima e exporta SQLite para path nativo sem file://", async () => {
    await expect(BackupRepository.create({ password: "123" })).rejects.toThrow(
      ValidationException,
    );

    const calls: { path: string; password: string }[] = [];
    dbBackupHooks.exportDb = async (path, password) => {
      calls.push({ path, password });
      new TestFile(path).write("db-content");
    };

    const file = await BackupRepository.create({ password: "  segredo123  " });
    expect(calls).toHaveLength(1);
    expect(calls[0]?.path.startsWith("file://")).toBe(false);
    expect(calls[0]?.password).toBe("segredo123");
    expect(file.exists).toBe(true);
  });

  test("backupMutations.create compartilha arquivo e limpa temporário no finally", async () => {
    const observer = new MutationObserver(client, backupMutations.create());
    await observer.mutate({ password: "segredo123" });

    expect(sharingCalls).toHaveLength(1);
    const sharedUri = sharingCalls[0]!.uri;
    expect(sharedUri.startsWith("file://")).toBe(true);
    expect(new TestFile(sharedUri).exists).toBe(false);
  });

  test("uploadToCloud envia .db, dados do usuário e mídias únicas (profile_images + note_images não deletadas)", async () => {
    const avatarFile = new TestFile(TestPaths.document, "avatar.jpg");
    avatarFile.write(new Uint8Array([1, 2, 3]));
    const noteFile = new TestFile(TestPaths.document, "note-photo.png");
    noteFile.write(new Uint8Array([4, 5, 6]));
    const deletedNoteFile = new TestFile(TestPaths.document, "deleted.png");
    deletedNoteFile.write(new Uint8Array([7, 8, 9]));

    testDb
      .insert(profileImages)
      .values([
        { userId: owner.id, type: "avatar", active: true, url: avatarFile.uri },
        { userId: owner.id, type: "banner", active: true, url: avatarFile.uri }, // duplicada
        {
          userId: owner.id,
          type: "avatar",
          active: false,
          url: "file:///arquivo-inexistente.jpg",
        },
      ])
      .run();

    const [activeNote] = testDb
      .insert(notes)
      .values({ userId: owner.id, content: "Nota ativa" })
      .returning()
      .all();
    const [deletedNote] = testDb
      .insert(notes)
      .values({
        userId: owner.id,
        content: "Nota excluída",
        deletedAt: new Date(),
      })
      .returning()
      .all();

    testDb
      .insert(noteImages)
      .values([
        { noteId: activeNote!.id, imageUrl: noteFile.uri },
        { noteId: deletedNote!.id, imageUrl: deletedNoteFile.uri },
      ])
      .run();

    let capturedUrl = "";
    let capturedForm: FormData | null = null;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      capturedUrl = String(input);
      capturedForm = init?.body as FormData;
      return new Response(
        JSON.stringify({
          id: "bkp-1",
          filePath: "backups/p1/bkp-1.db",
          images: [
            { local_path: avatarFile.uri, path: "backups/p1/bkp-1/images/0.jpg" },
            { local_path: noteFile.uri, path: "backups/p1/bkp-1/images/1.png" },
          ],
          createdAt: "2026-12-29T20:00:00.000Z",
        }),
        { status: 201, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const observer = new MutationObserver(client, backupMutations.createCloud());
    const result = await observer.mutate({ password: "minha-senha" });

    expect(capturedUrl).toBe("http://backup.test:3000/api/backup");
    expect(capturedForm).not.toBeNull();
    expect(capturedForm!.get("userName")).toBe(owner.username);
    expect(capturedForm!.get("firstName")).toBe(owner.firstName);
    expect(capturedForm!.get("password")).toBe("minha-senha");
    expect(capturedForm!.getAll("imageLocalPaths")).toEqual([
      avatarFile.uri,
      noteFile.uri,
    ]);
    expect(capturedForm!.getAll("images")).toHaveLength(2);
    expect(result.id).toBe("bkp-1");
    expect(useToastStore.getState().currentToast?.message).toBe(
      "Backup salvo na nuvem.",
    );
  });

  test("uploadToCloud lança ProviderException quando EXPO_PUBLIC_API_URL não está configurada ou API falha", async () => {
    const dbFile = new TestFile(TestPaths.cache, "tmp.db");
    dbFile.write("db");

    delete process.env.EXPO_PUBLIC_API_URL;
    await expect(
      BackupRepository.uploadToCloud(dbFile as never, {
        password: "minha-senha",
      }),
    ).rejects.toThrow(ProviderException);

    process.env.EXPO_PUBLIC_API_URL = "http://backup.test:3000";
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ error: "Falha no servidor" }), {
        status: 500,
      })) as unknown as typeof fetch;

    await expect(
      BackupRepository.uploadToCloud(dbFile as never, {
        password: "minha-senha",
      }),
    ).rejects.toThrow("Falha no servidor");
  });

  test("restoreLocal aceita content:// (copiando pro cache), restaura o banco e remove o temporário", async () => {
    const realFile = new TestFile(TestPaths.document, "external-backup.db");
    realFile.write("encrypted-backup-data");
    const contentUri = "content://com.android.providers/downloads/backup.db";
    registerContentUri(contentUri, realFile.uri.replace(/^file:\/\//, ""));

    const restoredCalls: { path: string; password: string }[] = [];
    dbBackupHooks.restoreDb = async (path, password) => {
      restoredCalls.push({ path, password });
      expect(new TestFile(path).exists).toBe(true);
    };

    const observer = new MutationObserver(
      client,
      backupMutations.restoreLocal(),
    );
    await observer.mutate({
      fileUri: contentUri,
      password: "senha-local-123",
    });

    expect(restoredCalls).toHaveLength(1);
    expect(restoredCalls[0]?.path.startsWith("file://")).toBe(false);
    expect(restoredCalls[0]?.password).toBe("senha-local-123");
    // Cópia temporária foi apagada após restaurar
    expect(new TestFile(restoredCalls[0]!.path).exists).toBe(false);
    expect(useToastStore.getState().currentToast?.message).toBe(
      "Backup restaurado com sucesso.",
    );
  });

  test("restoreCloud baixa .db + imagens, restaura banco, reescreve local_path no SQLite e recarrega sessão", async () => {
    const oldAvatarPath = "file:///old-phone/avatar.jpg";
    const oldNotePath = "file:///old-phone/note.png";

    testDb
      .insert(profileImages)
      .values({
        userId: owner.id,
        type: "avatar",
        active: true,
        url: oldAvatarPath,
      })
      .run();

    const [note] = testDb
      .insert(notes)
      .values({ userId: owner.id, content: "Nota com foto" })
      .returning()
      .all();

    testDb
      .insert(noteImages)
      .values({ noteId: note!.id, imageUrl: oldNotePath })
      .run();

    const remoteDbBytes = new Uint8Array([11, 22, 33, 44]);
    const remoteAvatarBytes = new Uint8Array([101, 102, 103]);
    const remoteNoteBytes = new Uint8Array([201, 202, 203]);

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith("/api/backup/bkp-99/restore")) {
        return new Response(
          JSON.stringify({
            id: "bkp-99",
            filePath: "backups/p1/bkp-99.db",
            images: [
              {
                index: 0,
                local_path: oldAvatarPath,
                path: "backups/p1/bkp-99/images/0-aaa.jpg",
              },
              {
                index: 1,
                local_path: oldNotePath,
                path: "backups/p1/bkp-99/images/1-bbb.png",
              },
            ],
            createdAt: "2026-12-29T20:00:00.000Z",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      if (url.endsWith("/api/backup/bkp-99/file")) {
        return new Response(remoteDbBytes, { status: 200 });
      }
      if (url.endsWith("/api/backup/bkp-99/images/0")) {
        return new Response(remoteAvatarBytes, {
          status: 200,
          headers: { "Content-Type": "image/jpeg" },
        });
      }
      if (url.endsWith("/api/backup/bkp-99/images/1")) {
        return new Response(remoteNoteBytes, {
          status: 200,
          headers: { "Content-Type": "image/png" },
        });
      }
      return new Response(null, { status: 404 });
    }) as typeof fetch;

    let restoredDbBytes: Uint8Array<ArrayBufferLike> = new Uint8Array();
    let restoredDbTempPath = "";
    dbBackupHooks.restoreDb = async (path) => {
      restoredDbTempPath = path;
      restoredDbBytes = new TestFile(path).bytesSync();
    };

    const observer = new MutationObserver(
      client,
      backupMutations.restoreCloud(),
    );
    await observer.mutate({
      backupId: "bkp-99",
      password: "senha-nuvem-123",
    });

    // .db baixado corresponde exatamente e temporário foi removido
    expect(restoredDbBytes).toEqual(remoteDbBytes);
    expect(new TestFile(restoredDbTempPath).exists).toBe(false);

    // URLs no SQLite foram reescritas para os arquivos baixados no diretório persistente
    const [updatedProfileImg] = testDb
      .select()
      .from(profileImages)
      .where(eq(profileImages.userId, owner.id))
      .all();
    const [updatedNoteImg] = testDb
      .select()
      .from(noteImages)
      .where(eq(noteImages.noteId, note!.id))
      .all();

    expect(updatedProfileImg?.url).not.toBe(oldAvatarPath);
    expect(updatedProfileImg?.url).toContain("restored-media/bkp-99/0-aaa.jpg");
    expect(new TestFile(updatedProfileImg!.url).bytesSync()).toEqual(
      remoteAvatarBytes,
    );

    expect(updatedNoteImg?.imageUrl).toContain(
      "restored-media/bkp-99/1-bbb.png",
    );
    expect(new TestFile(updatedNoteImg!.imageUrl).bytesSync()).toEqual(
      remoteNoteBytes,
    );

    // Sessão recarregada já enxerga o avatar restaurado
    expect(useAuthStore.getState().user?.profileImages?.[0]?.url).toBe(
      updatedProfileImg?.url,
    );
    expect(useToastStore.getState().currentToast?.message).toBe(
      "Backup restaurado da nuvem com sucesso.",
    );
  });

  test("listCloud e downloadCloudBackup propagam erro 401 como ProviderException", async () => {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.includes("?userName=")) {
        return new Response(
          JSON.stringify({
            backups: [
              {
                id: "bkp-1",
                filePath: "backups/p1/bkp-1.db",
                imagesCount: 2,
                createdAt: "2026-12-29T20:00:00.000Z",
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      return new Response(
        JSON.stringify({ error: "Senha do backup incorreta." }),
        { status: 401, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const list = await BackupRepository.listCloud();
    expect(list).toHaveLength(1);
    expect(list[0]?.id).toBe("bkp-1");

    await expect(
      BackupRepository.downloadCloudBackup({
        backupId: "bkp-1",
        password: "senha-errada",
      }),
    ).rejects.toThrow("Senha do backup incorreta.");
  });
});
