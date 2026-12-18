import { beforeEach, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { fonts, seeds, themes, users } from "../../src/lib/db/schema";
import { seedDatabase } from "../../src/lib/db/seed";
import { resetDatabase, testDb } from "../helpers/database";

beforeEach(resetDatabase);

test("adiciona os temas e fontes ao seed anterior sem duplicar o catálogo", () => {
  testDb.insert(seeds).values({ version: 1 }).run();

  seedDatabase();
  seedDatabase();

  const catalog = testDb.select().from(themes).all();
  const bundledFonts = testDb.select().from(fonts).all();
  expect(testDb.select().from(users).all()).toEqual([]);
  expect(
    testDb
      .select()
      .from(seeds)
      .all()
      .map(({ version }) => version),
  ).toEqual([1, 2, 3]);
  expect(bundledFonts.map(({ name }) => name)).toEqual([
    "Plus Jakarta Sans",
    "Newsreader",
    "JetBrains Mono",
  ]);
  expect(catalog).toHaveLength(64);
  expect(
    catalog.every(
      ({ userId, uiFont, noteFont }) =>
        userId === null &&
        uiFont === bundledFonts[0]?.id &&
        noteFont === bundledFonts[0]?.id,
    ),
  ).toBe(true);
  expect(
    catalog.find(({ name, variant }) => name === "Azul" && variant === "light"),
  ).toMatchObject({
    primary: "#2B7FFF",
    background: "#FAFAFA",
    destructive: "#EF4444",
  });
  expect(
    catalog.find(({ name, variant }) => name === "Azul" && variant === "dark"),
  ).toMatchObject({
    primary: "#2B7FFF",
    background: "#09090B",
    destructive: "#DC2626",
  });
  expect(
    catalog.find(
      ({ name, variant }) => name === "Kanagawa" && variant === "dark",
    ),
  ).toMatchObject({
    background: "#1F1F28",
    card: "#2A2A37",
    primary: "#7E9CD8",
    accent: "#D27E99",
    destructive: "#E46876",
  });
  expect(
    catalog.filter(({ variant }) => variant === "dark").map(({ name }) => name),
  ).toEqual(
    expect.arrayContaining([
      "Gruvbox",
      "Rosé Pine",
      "Tokyo Night",
      "Nord",
      "Dracula",
      "Forja",
      "Tempestade",
      "Ocaso",
      "Alabastro",
    ]),
  );
});

test("uma fonte local pode ser escolhida e removida sem criar ou excluir temas", () => {
  seedDatabase();
  const owner = testDb.select().from(users).get()!;
  const customFont = testDb
    .insert(fonts)
    .values({
      name: "Minha fonte",
      path: "fonts/minha-fonte.ttf",
      userId: owner.id,
    })
    .returning()
    .get()!;

  testDb
    .update(users)
    .set({ noteFontOverride: customFont.id })
    .where(eq(users.id, owner.id))
    .run();
  expect(testDb.select().from(users).get()?.noteFontOverride).toBe(
    customFont.id,
  );
  expect(testDb.select().from(themes).all()).toHaveLength(64);

  testDb.delete(fonts).where(eq(fonts.id, customFont.id)).run();
  expect(testDb.select().from(users).get()?.noteFontOverride).toBeNull();
  expect(testDb.select().from(themes).all()).toHaveLength(64);
});
