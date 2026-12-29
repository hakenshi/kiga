import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { env } from "@/lib/env";
import type { EncryptedPassword } from "@/lib/mongo/models/backups";

const ALGORITHM = "aes-256-gcm";
const IV_LENGTH = 12;

function getEncryptionKey(): Buffer {
  return Buffer.from(env.BACKUP_ENCRYPTION_KEY, "hex");
}

export function encryptBackupPassword(password: string): EncryptedPassword {
  const iv = randomBytes(IV_LENGTH);
  const cipher = createCipheriv(ALGORITHM, getEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: ciphertext.toString("hex"),
    iv: iv.toString("hex"),
    authTag: authTag.toString("hex"),
  };
}

export function decryptBackupPassword(encrypted: EncryptedPassword): string {
  const decipher = createDecipheriv(
    ALGORITHM,
    getEncryptionKey(),
    Buffer.from(encrypted.iv, "hex"),
  );
  decipher.setAuthTag(Buffer.from(encrypted.authTag, "hex"));

  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(encrypted.ciphertext, "hex")),
    decipher.final(),
  ]);

  return plaintext.toString("utf8");
}

export function verifyBackupPassword(
  candidate: string,
  encrypted: EncryptedPassword,
): boolean {
  const stored = Buffer.from(decryptBackupPassword(encrypted), "utf8");
  const incoming = Buffer.from(candidate, "utf8");
  if (stored.length !== incoming.length) return false;
  return timingSafeEqual(stored, incoming);
}
