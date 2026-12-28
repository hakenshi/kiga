import { createHash, randomBytes } from "node:crypto";
import { mock } from "bun:test";
import { sqlite, testDb } from "./helpers/database";
import { testStorage } from "./helpers/storage";

// Somente as fronteiras nativas são substituídas, nunca os repositories.
mock.module("@/lib/db", () => ({
  default: testDb,
  db: testDb,
  expo: sqlite,
  initDb: async () => {},
}));
mock.module("@/lib/storage", () => ({ appStorage: testStorage }));
mock.module("expo-sqlite/kv-store", () => ({ default: testStorage }));
mock.module("expo-crypto", () => ({
  CryptoDigestAlgorithm: { MD5: "MD5", SHA256: "SHA256" },
  digestStringAsync: async (algorithm: string, data: string) =>
    createHash(algorithm.toLowerCase()).update(data).digest("hex"),
  getRandomBytes: (byteCount: number) => new Uint8Array(randomBytes(byteCount)),
}));
mock.module("lucide-react-native", () => ({
  Angry: () => null,
  Frown: () => null,
  Laugh: () => null,
  Meh: () => null,
  Smile: () => null,
}));
