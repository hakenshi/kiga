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

let db: ExpoSQLiteDatabase<typeof fullSchema>;
let sqlite: SQLiteDatabase;

const getOrCreateDbKey = async (): Promise<string> => {
  const existing = await SecureStore.getItemAsync(DB_KEY_STORAGE_KEY);
  if (existing) return existing;

  const keyBytes = await Crypto.getRandomBytesAsync(32);
  const keyHex = bytesToHex(keyBytes);
  await SecureStore.setItemAsync(DB_KEY_STORAGE_KEY, keyHex);
  return keyHex;
};


export const initDb = async (database: SQLiteDatabase) => {
  sqlite = database;
  const keyHex = await getOrCreateDbKey();
  await database.execAsync(`PRAGMA key = "x'${keyHex}'";`);
  await database.execAsync("PRAGMA journal_mode = WAL;");
  await database.execAsync("PRAGMA foreign_keys = OFF;");
  db = drizzle(database, { schema: fullSchema });
  await migrate(db, migrations);
  await database.execAsync(seedSql);
  await database.execAsync("PRAGMA foreign_keys = ON;");
};


export const exportDb = async (path: string, password: string) => {
  await sqlite.runAsync(
    "ATTACH DATABASE ? AS backup KEY ?",
    [path, password]
  )

  try {
    await sqlite.getFirstAsync(
      "SELECT sqlcipher_export('backup')"
    )
  } finally {
    await sqlite.execAsync("DETACH DATABASE backup")
  }

}

export const restoreDb = async (path: string, password: string) => {
  await sqlite.runAsync(
    "ATTACH DATABASE ? AS backup KEY ?",
    [path, password]
  )

  try {
    // Valida descriptografia antes de remover qualquer tabela do banco atual.
    await sqlite.getFirstAsync("SELECT count(*) FROM backup.sqlite_master")

    await sqlite.execAsync("PRAGMA foreign_keys = OFF;")

    const objects = await sqlite.getAllAsync<{ type: string; name: string }>(
      "SELECT type, name FROM main.sqlite_master WHERE type IN ('view', 'trigger', 'table') AND name NOT LIKE 'sqlite_%'"
    )

    for (const { type, name } of objects) {
      const escaped = name.replace(/"/g, '""')
      await sqlite.execAsync(`DROP ${type.toUpperCase()} IF EXISTS main."${escaped}";`)
    }

    const seq = await sqlite.getFirstAsync<{ name: string }>(
      "SELECT name FROM main.sqlite_master WHERE type = 'table' AND name = 'sqlite_sequence'"
    )
    if (seq) {
      await sqlite.execAsync("DELETE FROM main.sqlite_sequence;")
    }

    await sqlite.getFirstAsync("SELECT sqlcipher_export('main', 'backup')")
  } finally {
    await sqlite.execAsync("DETACH DATABASE backup").catch(() => {})
    await sqlite.execAsync("PRAGMA foreign_keys = ON;").catch(() => {})
  }

  await migrate(db, migrations)
}

export { db as default };
