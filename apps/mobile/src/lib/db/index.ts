import type { SQLiteDatabase } from "expo-sqlite";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import * as schema from "./schema";
import * as relations from "./relations";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "../../../drizzle/migrations";

const fullSchema = { ...schema, ...relations };

export let db: ExpoSQLiteDatabase<typeof fullSchema>;

export const initDb = async (database: SQLiteDatabase) => {
  await database.execAsync("PRAGMA journal_mode = WAL;");
  await database.execAsync("PRAGMA foreign_keys = OFF;");
  db = drizzle(database, { schema: fullSchema });
  await migrate(db, migrations);
  await database.execAsync("PRAGMA foreign_keys = ON;");
};

export { db as default };
