import "server-only";

import { ObjectId } from "mongodb";
import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { verifyBackupPassword } from "@/lib/crypto/backup-password";
import type { BackupsDocument } from "@/lib/mongo/models/backups";
import { findBackupById } from "@/repositories/backups";
import { findPatientByUsername } from "@/repositories/patients";

const restoreCredentialsSchema = z.object({
  userName: z
    .string()
    .trim()
    .min(1, "Nome de usuário do paciente é obrigatório."),
  password: z
    .string()
    .trim()
    .min(6, "A senha do backup deve ter pelo menos 6 caracteres."),
});

type AuthorizedResult =
  | { ok: true; backup: BackupsDocument }
  | { ok: false; response: NextResponse };

export async function authorizeBackupRestore(
  request: NextRequest,
  rawId: string,
): Promise<AuthorizedResult> {
  if (!ObjectId.isValid(rawId)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "ID de backup inválido." },
        { status: 400 },
      ),
    };
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Corpo da requisição JSON inválido." },
        { status: 400 },
      ),
    };
  }

  const parsed = restoreCredentialsSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Dados inválidos." },
        { status: 400 },
      ),
    };
  }

  const { userName, password } = parsed.data;
  const patient = await findPatientByUsername(userName);
  const backup = await findBackupById(ObjectId.createFromHexString(rawId));

  if (!patient || !backup || !backup.patientId.equals(patient._id)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Backup não encontrado." },
        { status: 404 },
      ),
    };
  }

  if (!verifyBackupPassword(password, backup.password)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Senha do backup incorreta." },
        { status: 401 },
      ),
    };
  }

  return { ok: true, backup };
}
