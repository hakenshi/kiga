import { createHash, randomBytes } from "node:crypto";
import { mock } from "bun:test";
import { sqlite, testDb } from "./helpers/database";
import {
  dbBackupHooks,
  TestDirectory,
  TestFile,
  TestPaths,
  testSharing,
} from "./helpers/filesystem";
import { testStorage } from "./helpers/storage";

// Somente as fronteiras nativas são substituídas, nunca os repositories.
mock.module("@/lib/db", () => ({
  default: testDb,
  db: testDb,
  expo: sqlite,
  initDb: async () => {},
  exportDb: (path: string, password: string) =>
    dbBackupHooks.exportDb(path, password),
  restoreDb: (path: string, password: string) =>
    dbBackupHooks.restoreDb(path, password),
}));
mock.module("expo-file-system", () => ({
  File: TestFile,
  Directory: TestDirectory,
  Paths: TestPaths,
}));
mock.module("expo-sharing", () => testSharing);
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
