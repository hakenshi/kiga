import { bytesToHex } from "@noble/hashes/utils.js";
import * as Crypto from "expo-crypto";

const SALT_BYTES = 16;

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function digestWithSalt(
  password: string,
  saltHex: string,
): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${saltHex}:${password}`,
  );
}

export async function saltAndHash(password: string): Promise<string> {
  const saltHex = bytesToHex(Crypto.getRandomBytes(SALT_BYTES));
  const hashHex = await digestWithSalt(password, saltHex);
  return `${saltHex}:${hashHex}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [saltHex, expectedHex] = parts;
  if (!saltHex || !expectedHex) return false;

  const derivedHex = await digestWithSalt(password, saltHex);
  return constantTimeEqual(derivedHex, expectedHex);
}
