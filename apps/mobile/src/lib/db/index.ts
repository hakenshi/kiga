import type { SQLiteDatabase } from "expo-sqlite";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";
import { bytesToHex } from "@noble/hashes/utils.js";
import * as schema from "./schema";
import * as relations from "./relations";
import migrations from "../../../drizzle/migrations";
import seedSql from "./seed.sql";

const DB_KEY_STORAGE_KEY = "kiga.db.encryptionKey";
const fullSchema = { ...schema, ...relations };

export let db: ExpoSQLiteDatabase<typeof fullSchema>;

const getOrCreateDbKey = async (): Promise<string> => {
  const existing = await SecureStore.getItemAsync(DB_KEY_STORAGE_KEY);
  if (existing) return existing;

  const keyBytes = await Crypto.getRandomBytesAsync(32);
  const keyHex = bytesToHex(keyBytes);
  await SecureStore.setItemAsync(DB_KEY_STORAGE_KEY, keyHex);
  return keyHex;
};

export const initDb = async (database: SQLiteDatabase) => {
  const keyHex = await getOrCreateDbKey();
  await database.execAsync(`PRAGMA key = "x'${keyHex}'";`);
  await database.execAsync("PRAGMA journal_mode = WAL;");
  await database.execAsync("PRAGMA foreign_keys = OFF;");
  db = drizzle(database, { schema: fullSchema });
  await migrate(db, migrations);
  await database.execAsync(seedSql);
  await database.execAsync("PRAGMA foreign_keys = ON;");
};

export { db as default };
