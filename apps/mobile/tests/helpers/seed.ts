import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { fonts, themes, users } from "../../src/lib/db/schema";
import { testDb } from "./database";
import { userInsert } from "./fixtures";

// Cópia em memória do banco que vai no app, migrada como o initDb faz.
const bundled = drizzle(
  Database.deserialize(
    await Bun.file(`${import.meta.dir}/../../assets/seed.db`).bytes(),
  ),
);
bundled.run("PRAGMA foreign_keys = OFF");
migrate(bundled, { migrationsFolder: `${import.meta.dir}/../../drizzle` });

export function seedAppearance() {
  testDb.insert(fonts).values(bundled.select().from(fonts).all()).run();
  testDb.insert(themes).values(bundled.select().from(themes).all()).run();
}

export function seedUsers() {
  const owner = testDb.insert(users).values(userInsert).returning().get();
  const other = testDb
    .insert(users)
    .values({ ...userInsert, username: "outra_conta" })
    .returning()
    .get();
  return { owner, other };
}
