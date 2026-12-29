import { and, eq, isNull } from "drizzle-orm";
import { Directory, File, Paths } from "expo-file-system";
import db, { exportDb, restoreDb } from "@/lib/db";
import { noteImages, notes, profileImages } from "@/lib/db/schema";
import {
  createBackupSchema,
  restoreCloudBackupSchema,
  restoreLocalBackupSchema,
} from "@/lib/db/zod/schemas/backup.schema";
import { ProviderException } from "@/lib/exceptions/provider/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { AuthRepository } from "./auth-repository";
import { BaseRepository } from "./base-repository";

type CloudPatientGender = "male" | "female" | "other";

export type CloudBackupImage = {
  local_path: string;
  path: string;
};

export type CloudBackupResponse = {
  id: string;
  filePath: string;
  images: CloudBackupImage[];
  createdAt: string;
};

export type CloudBackupSummary = {
  id: string;
  filePath: string;
  imagesCount: number;
  createdAt: string;
};

export type CloudRestoreManifest = {
  id: string;
  filePath: string;
  images: { index: number; local_path: string; path: string }[];
  createdAt: string;
};

export type MediaPathReplacement = {
  local_path: string;
  restoredUri: string;
};

const EXT_TO_MIME: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  heif: "image/heif",
};

function resolveCloudGender(user: User): CloudPatientGender {
  const primary = user.genders?.[0]?.name;
  if (primary === "male" || primary === "female") return primary;
  return "other";
}

function resolveImageMime(uri: string): string {
  const ext = uri.split(".").pop()?.split("?")[0]?.toLowerCase() ?? "";
  return EXT_TO_MIME[ext] ?? "application/octet-stream";
}

function resolveImageFileName(path: string, fallbackIndex: number): string {
  const segment = path.split("/").pop()?.split("?")[0]?.trim();
  if (segment) return segment;
  return `media-${fallbackIndex}`;
}

function getApiBaseUrl(): string {
  const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!apiUrl) {
    throw new ProviderException(
      "URL do servidor de backup (EXPO_PUBLIC_API_URL) não configurada.",
    );
  }
  return apiUrl.replace(/\/$/, "");
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  const payload = (await response.json().catch(() => null)) as {
    error?: string;
  } | null;
  return payload?.error ?? fallback;
}

function collectUserMediaPaths(userId: number): string[] {
  const profileRows = db
    .select({ url: profileImages.url })
    .from(profileImages)
    .where(eq(profileImages.userId, userId))
    .all();

  const noteRows = db
    .select({ url: noteImages.imageUrl })
    .from(noteImages)
    .innerJoin(notes, eq(noteImages.noteId, notes.id))
    .where(and(eq(notes.userId, userId), isNull(notes.deletedAt)))
    .all();

  const uniquePaths = new Set<string>();
  for (const row of [...profileRows, ...noteRows]) {
    if (row.url) uniquePaths.add(row.url);
  }

  return Array.from(uniquePaths);
}

export class BackupRepository extends BaseRepository {
  public static async create(data: CreateBackupSchema) {
    const parsed = createBackupSchema.safeParse(data);

    if (!parsed.success) {
      throw new ValidationException(
        parsed.error.issues[0]?.message ??
          "A senha deve ter pelo menos 6 caracteres.",
      );
    }

    const file = new File(Paths.cache, `kiga-backup-${Date.now()}.db`);
    const nativePath = file.uri.replace(/^file:\/\//, "");

    await exportDb(nativePath, parsed.data.password);

    return file;
  }

  public static async uploadToCloud(
    file: File,
    data: CreateBackupSchema,
  ): Promise<CloudBackupResponse> {
    const parsed = createBackupSchema.safeParse(data);

    if (!parsed.success) {
      throw new ValidationException(
        parsed.error.issues[0]?.message ??
          "A senha deve ter pelo menos 6 caracteres.",
      );
    }

    const apiUrl = getApiBaseUrl();
    const user = AuthRepository.getSession();
    const formData = new FormData();

    formData.append("file", {
      uri: file.uri,
      name: file.name,
      type: "application/octet-stream",
    } as unknown as Blob);
    formData.append("password", parsed.data.password);
    formData.append("firstName", user.firstName);
    formData.append("secondName", user.secondName);
    formData.append("userName", user.username);
    formData.append("birthDate", new Date(user.birthDate).toISOString());
    formData.append("gender", resolveCloudGender(user));

    const mediaPaths = collectUserMediaPaths(user.id);
    for (const localPath of mediaPaths) {
      if (!localPath.startsWith("file://")) continue;
      const mediaFile = new File(localPath);
      if (!mediaFile.exists) continue;

      formData.append("images", {
        uri: localPath,
        name: mediaFile.name || `image-${Date.now()}`,
        type: resolveImageMime(localPath),
      } as unknown as Blob);
      formData.append("imageLocalPaths", localPath);
    }

    const response = await fetch(`${apiUrl}/api/backup`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new ProviderException(
        await readErrorMessage(
          response,
          "Não foi possível enviar o backup para a nuvem.",
        ),
      );
    }

    return (await response.json()) as CloudBackupResponse;
  }

  public static async listCloud(): Promise<CloudBackupSummary[]> {
    const apiUrl = getApiBaseUrl();
    const user = AuthRepository.getSession();
    const query = encodeURIComponent(user.username);

    const response = await fetch(`${apiUrl}/api/backup?userName=${query}`);
    if (!response.ok) {
      throw new ProviderException(
        await readErrorMessage(
          response,
          "Não foi possível listar os backups na nuvem.",
        ),
      );
    }

    const payload = (await response.json()) as {
      backups: CloudBackupSummary[];
    };
    return payload.backups;
  }

  public static async prepareLocalFile(
    data: RestoreLocalBackupSchema,
  ): Promise<{ file: File; isTempCopy: boolean; password: string }> {
    const parsed = restoreLocalBackupSchema.safeParse(data);

    if (!parsed.success) {
      throw new ValidationException(
        parsed.error.issues[0]?.message ?? "Dados de restauração inválidos.",
      );
    }

    const { fileUri, password } = parsed.data;
    const sourceFile = new File(fileUri);

    if (fileUri.startsWith("file://")) {
      return { file: sourceFile, isTempCopy: false, password };
    }

    // No Android, arquivos vindos do seletor podem usar content://, que o SQLite não aceita.
    const tempFile = new File(Paths.cache, `kiga-restore-${Date.now()}.db`);
    sourceFile.copy(tempFile);
    return { file: tempFile, isTempCopy: true, password };
  }

  public static async restoreFromFile(file: File, password: string) {
    const parsed = createBackupSchema.safeParse({ password });

    if (!parsed.success) {
      throw new ValidationException(
        parsed.error.issues[0]?.message ??
          "A senha deve ter pelo menos 6 caracteres.",
      );
    }

    const nativePath = file.uri.replace(/^file:\/\//, "");
    await restoreDb(nativePath, parsed.data.password);
  }

  public static async downloadCloudBackup(
    data: RestoreCloudBackupSchema,
  ): Promise<{
    dbFile: File;
    mediaReplacements: MediaPathReplacement[];
    password: string;
  }> {
    const parsed = restoreCloudBackupSchema.safeParse(data);

    if (!parsed.success) {
      throw new ValidationException(
        parsed.error.issues[0]?.message ?? "Dados de restauração inválidos.",
      );
    }

    const { backupId, password } = parsed.data;
    const apiUrl = getApiBaseUrl();
    const user = AuthRepository.getSession();
    const credentials = JSON.stringify({
      userName: user.username,
      password,
    });
    const headers = { "Content-Type": "application/json" };

    const manifestResponse = await fetch(
      `${apiUrl}/api/backup/${encodeURIComponent(backupId)}/restore`,
      { method: "POST", headers, body: credentials },
    );

    if (!manifestResponse.ok) {
      throw new ProviderException(
        await readErrorMessage(
          manifestResponse,
          "Não foi possível autorizar a restauração do backup.",
        ),
      );
    }

    const manifest = (await manifestResponse.json()) as CloudRestoreManifest;

    const dbResponse = await fetch(
      `${apiUrl}/api/backup/${encodeURIComponent(backupId)}/file`,
      { method: "POST", headers, body: credentials },
    );

    if (!dbResponse.ok) {
      throw new ProviderException(
        await readErrorMessage(
          dbResponse,
          "Não foi possível baixar o arquivo do backup.",
        ),
      );
    }

    const dbFile = new File(
      Paths.cache,
      `kiga-cloud-restore-${backupId}-${Date.now()}.db`,
    );
    dbFile.write(new Uint8Array(await dbResponse.arrayBuffer()));

    const mediaReplacements: MediaPathReplacement[] = [];

    if (manifest.images.length > 0) {
      const mediaDir = new Directory(
        Paths.document,
        "restored-media",
        backupId,
      );
      if (!mediaDir.exists) {
        mediaDir.create({ intermediates: true, idempotent: true });
      }

      for (const image of manifest.images) {
        const imgResponse = await fetch(
          `${apiUrl}/api/backup/${encodeURIComponent(backupId)}/images/${image.index}`,
          { method: "POST", headers, body: credentials },
        );

        if (!imgResponse.ok) {
          throw new ProviderException(
            await readErrorMessage(
              imgResponse,
              "Não foi possível baixar uma imagem do backup.",
            ),
          );
        }

        const targetFile = new File(
          mediaDir,
          resolveImageFileName(image.path, image.index),
        );
        targetFile.write(new Uint8Array(await imgResponse.arrayBuffer()));
        mediaReplacements.push({
          local_path: image.local_path,
          restoredUri: targetFile.uri,
        });
      }
    }

    return { dbFile, mediaReplacements, password };
  }

  public static rewriteMediaPaths(replacements: MediaPathReplacement[]) {
    if (replacements.length === 0) return;

    db.transaction((tx) => {
      for (const { local_path, restoredUri } of replacements) {
        if (local_path === restoredUri) continue;

        tx.update(profileImages)
          .set({ url: restoredUri })
          .where(eq(profileImages.url, local_path))
          .run();

        tx.update(noteImages)
          .set({ imageUrl: restoredUri })
          .where(eq(noteImages.imageUrl, local_path))
          .run();
      }
    });
  }
}
