import type { SQLiteDatabase } from "expo-sqlite";
import { drizzle, type ExpoSQLiteDatabase } from "drizzle-orm/expo-sqlite";
import * as schema from "./schema";
import * as relations from "./relations";
import { SplashScreen } from "expo-router";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import migrations from "../../../drizzle/migrations";
import { NoteRepository } from "@/repositories/note-repository";
import { useAuthStore } from "@/stores/auth-store";
import { DatabaseExceptionFilter } from "../exceptions/database/filter.exception";

const fullSchema = { ...schema, ...relations };

export let db: ExpoSQLiteDatabase<typeof fullSchema>;

export const initDb = async (database: SQLiteDatabase) => {
  try {
    await database.execAsync("PRAGMA journal_mode = WAL;");
    await database.execAsync("PRAGMA foreign_keys = OFF;");
    db = drizzle(database, { schema: fullSchema });
    await migrate(db, migrations);
    await database.execAsync("PRAGMA foreign_keys = ON;");
    NoteRepository.purgeDeleted();
    useAuthStore.getState().restoreSession();
  } catch (error) {
    throw DatabaseExceptionFilter.from(error);
  } finally {
    SplashScreen.hideAsync().catch(() => {});
  }
};

export { db as default };
