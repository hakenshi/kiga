import type { SQLiteDatabase } from "expo-sqlite";
import { SplashScreen } from "expo-router";
import { initDb } from "@/lib/db";
import { DatabaseExceptionFilter } from "@/lib/exceptions/database/filter.exception";
import { NoteRepository } from "@/repositories/note-repository";
import { useAuthStore } from "@/stores/auth-store";

export const initApp = async (database: SQLiteDatabase) => {
  try {
    await initDb(database);
    NoteRepository.purgeDeleted();
    useAuthStore.getState().restoreSession();
  } catch (error) {
    throw DatabaseExceptionFilter.from(error);
  } finally {
    SplashScreen.hideAsync().catch(() => {});
  }
};
