import { extname } from "node:path";
import { ObjectId } from "mongodb";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { encryptBackupPassword } from "@/lib/crypto/backup-password";
import type { BackupImage } from "@/lib/mongo/models/backups";
import { genderEnum } from "@/lib/mongo/models/patients";
import { deleteFromBucket, uploadToBucket } from "@/lib/s3";
import { createBackup, findBackupsByPatient } from "@/repositories/backups";

import {
  findPatientByUsername,
  upsertPatientByUsername,
} from "@/repositories/patients";

const uploadBackupFieldsSchema = z.object({
  password: z
    .string()
    .trim()
    .min(6, "A senha do backup deve ter pelo menos 6 caracteres."),
  firstName: z.string().trim().min(1, "Nome do paciente é obrigatório."),
  secondName: z.string().trim().min(1, "Sobrenome do paciente é obrigatório."),
  userName: z
    .string()
    .trim()
    .min(1, "Nome de usuário do paciente é obrigatório."),
  birthDate: z.coerce.date("Data de nascimento inválida."),
  gender: z.enum(genderEnum, "Gênero inválido."),
});

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/heic": ".heic",
  "image/heif": ".heif",
};

function resolveImageExtension(file: File, localPath: string): string {
  const fromName = extname(file.name || localPath).toLowerCase();
  if (/^\.[a-z0-9]{1,8}$/.test(fromName)) return fromName;
  return MIME_TO_EXT[file.type] ?? "";
}

export async function GET(request: NextRequest) {
  const userName = request.nextUrl.searchParams.get("userName")?.trim();
  if (!userName) {
    return NextResponse.json(
      { error: "Parâmetro userName é obrigatório." },
      { status: 400 },
    );
  }

  const patient = await findPatientByUsername(userName);
  if (!patient) {
    return NextResponse.json({ backups: [] }, { status: 200 });
  }

  const backups = await findBackupsByPatient(patient._id);

  return NextResponse.json(
    {
      backups: backups.map((backup) => ({
        id: backup._id.toHexString(),
        filePath: backup.filePath,
        imagesCount: backup.images.length,
        createdAt: backup.createdAt.toISOString(),
      })),
    },
    { status: 200 },
  );
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Envie os dados como multipart/form-data." },
      { status: 400 },
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Arquivo de backup inválido ou vazio." },
      { status: 400 },
    );
  }

  const rawImages = formData.getAll("images");
  const rawImageLocalPaths = formData.getAll("imageLocalPaths");

  if (rawImages.length !== rawImageLocalPaths.length) {
    return NextResponse.json(
      { error: "Quantidade de imagens e caminhos locais não confere." },
      { status: 400 },
    );
  }

  const imageFiles: { file: File; localPath: string }[] = [];
  for (let i = 0; i < rawImages.length; i++) {
    const img = rawImages[i];
    const localPath = rawImageLocalPaths[i];
    if (
      !(img instanceof File) ||
      img.size === 0 ||
      typeof localPath !== "string" ||
      localPath.trim().length === 0
    ) {
      return NextResponse.json(
        { error: "Imagem de backup ou local_path inválido." },
        { status: 400 },
      );
    }
    imageFiles.push({ file: img, localPath: localPath.trim() });
  }

  const parsed = uploadBackupFieldsSchema.safeParse({
    password: formData.get("password"),
    firstName: formData.get("firstName"),
    secondName: formData.get("secondName"),
    userName: formData.get("userName"),
    birthDate: formData.get("birthDate"),
    gender: formData.get("gender"),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
      { status: 400 },
    );
  }

  const { password, firstName, secondName, userName, birthDate, gender } =
    parsed.data;

  const patient = await upsertPatientByUsername({
    firstName,
    secondName,
    userName,
    birthDate,
    gender,
  });

  const backupId = new ObjectId();
  const createdAt = new Date();
  const patientHex = patient._id.toHexString();
  const backupHex = backupId.toHexString();
  const filePath = `backups/${patientHex}/${backupHex}.db`;

  const uploadedKeys: string[] = [];
  const images: BackupImage[] = [];

  try {
    const fileBytes = new Uint8Array(await file.arrayBuffer());
    await uploadToBucket(filePath, fileBytes, "application/octet-stream");
    uploadedKeys.push(filePath);

    for (let i = 0; i < imageFiles.length; i++) {
      const { file: imgFile, localPath } = imageFiles[i];
      const ext = resolveImageExtension(imgFile, localPath);
      const imageKey = `backups/${patientHex}/${backupHex}/images/${i}-${new ObjectId().toHexString()}${ext}`;
      const imageBytes = new Uint8Array(await imgFile.arrayBuffer());

      await uploadToBucket(
        imageKey,
        imageBytes,
        imgFile.type || "application/octet-stream",
      );
      uploadedKeys.push(imageKey);
      images.push({ local_path: localPath, path: imageKey });
    }

    await createBackup({
      _id: backupId,
      patientId: patient._id,
      filePath,
      password: encryptBackupPassword(password),
      images,
      createdAt,
    });
  } catch (error) {
    await Promise.allSettled(uploadedKeys.map((key) => deleteFromBucket(key)));
    throw error;
  }

  return NextResponse.json(
    {
      id: backupHex,
      filePath,
      images,
      createdAt: createdAt.toISOString(),
    },
    { status: 201 },
  );
}
