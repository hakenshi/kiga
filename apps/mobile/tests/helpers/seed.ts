import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { fonts, themes, users } from "../../src/lib/db/schema";
import { testDb } from "./database";
import { userInsert } from "./fixtures";

// Cópia em memória migrada e populada pelo mesmo seed.sql do app.
const seedSql = await Bun.file(
  `${import.meta.dir}/../../src/lib/db/seed.sql`,
).text();
const sqliteSeed = new Database(":memory:");
const bundled = drizzle(sqliteSeed);
sqliteSeed.run("PRAGMA foreign_keys = OFF");
migrate(bundled, { migrationsFolder: `${import.meta.dir}/../../drizzle` });
sqliteSeed.exec(seedSql);

export function seedAppearance() {
  testDb.insert(fonts).values(bundled.select().from(fonts).all()).run();
  testDb.insert(themes).values(bundled.select().from(themes).all()).run();
}

export function seedUsers() {
  const owner = testDb.insert(users).values(userInsert).returning().get();
  const other = testDb
    .insert(users)
    .values({
      ...userInsert,
      username: "outra_conta",
      email: "outra_conta@kiga.app",
    })
    .returning()
    .get();
  return { owner, other };
}
