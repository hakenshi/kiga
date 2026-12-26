import { plugin } from "bun";
import { Database } from "bun:sqlite";
import { afterEach, beforeEach, expect, mock, test } from "bun:test";
import type { SQLiteDatabase } from "expo-sqlite";
import {
  behaviors,
  noteBehaviors,
  notes,
  noteThoughts,
  thoughts,
  users,
} from "../../src/lib/db/schema";
import { AuthRepository } from "../../src/repositories/auth-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { resetDatabase, sqlite, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

mock.module("expo-sqlite", () => ({ addDatabaseChangeListener: () => {} }));
mock.module("expo-router", () => ({
  SplashScreen: { hideAsync: async () => {} },
}));

// No app quem transforma .sql em texto é o babel-plugin-inline-import.
plugin({
  name: "sql-como-texto",
  setup(build) {
    build.onLoad({ filter: /\.sql$/ }, async ({ path }) => ({
      loader: "object",
      exports: { default: await Bun.file(path).text() },
    }));
  },
});

// O setup.ts substitui "@/lib/db"; o sufixo carrega o arquivo verdadeiro.
const realDbModule = "../../src/lib/db/index.ts?real";
const { initDb }: typeof import("../../src/lib/db") = await import(
  realDbModule
);
mock.module("@/lib/db", () => ({
  default: testDb,
  db: testDb,
  expo: sqlite,
  initDb,
}));
const { initApp } = await import("../../src/lib/init-app");

// Só a parte da API do expo-sqlite que o initDb e o Drizzle usam.
function asExpoDatabase(database: Database) {
  return {
    execAsync: async (query: string) => database.exec(query),
    prepareSync: (query: string) => {
      const statement = database.prepare(query);
      return {
        executeSync: (params: string[]) => {
          const { changes, lastInsertRowid } = statement.run(...params);
          return { changes, lastInsertRowId: Number(lastInsertRowid) };
        },
        executeForRawResultSync: (params: string[]) => ({
          getAllSync: () => statement.values(...params),
        }),
      };
    },
  } as unknown as SQLiteDatabase;
}

const foreignKeys = (database: Database) =>
  database.query("PRAGMA foreign_keys").get();

beforeEach(async () => {
  resetDatabase();
  // O helper liga as foreign keys; aqui quem tem que ligar é o initDb.
  sqlite.exec("PRAGMA foreign_keys = OFF");
  await initDb(asExpoDatabase(sqlite));
});

afterEach(() => {
  useAuthStore.getState().logout();
  sqlite.exec("PRAGMA foreign_keys = ON");
});

test("initDb migra um banco novo e termina com as foreign keys ligadas", async () => {
  const database = new Database(":memory:");
  database.exec("PRAGMA foreign_keys = OFF");

  await initDb(asExpoDatabase(database));

  expect(foreignKeys(database)).toEqual({ foreign_keys: 1 });
  expect(database.query("SELECT * FROM notes").all()).toEqual([]);
  expect(() =>
    database.exec("INSERT INTO sessions (id, userId) VALUES (1, 999)"),
  ).toThrow("FOREIGN KEY constraint failed");
  database.close();
});

test("initApp apaga de vez as notas que já estavam excluídas", async () => {
  const { owner } = seedUsers();
  testDb
    .insert(notes)
    .values([
      { userId: owner.id, content: "excluída", deletedAt: new Date() },
      { userId: owner.id, content: "fica" },
    ])
    .run();

  await initApp(asExpoDatabase(sqlite));

  expect(testDb.select().from(notes).all()).toMatchObject([
    { content: "fica" },
  ]);
});

test("excluir a conta remove as notas e os vínculos só do dono", async () => {
  const { owner, other } = seedUsers();
  for (const { id: userId } of [owner, other]) {
    const note = testDb
      .insert(notes)
      .values({ userId, content: "privado" })
      .returning()
      .get();
    const thought = testDb
      .insert(thoughts)
      .values({ userId, name: "pensamento" })
      .returning()
      .get();
    testDb
      .insert(noteThoughts)
      .values({ noteId: note.id, thoughtsId: thought.id })
      .run();
  }
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });

  await AuthRepository.deleteAccount();

  expect(testDb.select().from(users).all()).toMatchObject([{ id: other.id }]);
  expect(testDb.select().from(notes).all()).toMatchObject([
    { userId: other.id },
  ]);
  expect(testDb.select().from(thoughts).all()).toMatchObject([
    { userId: other.id },
  ]);
  expect(testDb.select().from(noteThoughts).all()).toHaveLength(1);
});

test("excluir a conta remove os comportamentos próprios e os vínculos deles", async () => {
  const { owner } = seedUsers();
  const note = testDb
    .insert(notes)
    .values({ userId: owner.id, content: "privado" })
    .returning()
    .get();
  const behavior = testDb
    .insert(behaviors)
    .values({ userId: owner.id, name: "comportamento" })
    .returning()
    .get();
  testDb
    .insert(noteBehaviors)
    .values({ noteId: note.id, behaviorId: behavior.id })
    .run();
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });

  await AuthRepository.deleteAccount();

  expect(testDb.select().from(notes).all()).toEqual([]);
  expect(testDb.select().from(behaviors).all()).toEqual([]);
  expect(testDb.select().from(noteBehaviors).all()).toEqual([]);
});
