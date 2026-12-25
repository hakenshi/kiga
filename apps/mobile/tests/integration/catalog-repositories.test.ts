import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { z } from "zod";
import { DatabaseException } from "../../src/lib/exceptions/database/index.exception";
import { BehaviorRepository } from "../../src/repositories/behavior-repository";
import { CategoryRepository } from "../../src/repositories/category-repository";
import { EmotionRepository } from "../../src/repositories/emotion-repository";
import { MoodRepository } from "../../src/repositories/mood-repository";
import { ReactionRepository } from "../../src/repositories/reaction-repository";
import { ThoughtRepository } from "../../src/repositories/thought-repository";
import { resetDatabase, testDb } from "../helpers/database";
import {
  behaviors,
  categories,
  emotions,
  moods,
  reactions,
  thoughts,
} from "../../src/lib/db/schema";
import { useAuthStore } from "../../src/stores/auth-store";
import { seedUsers } from "../helpers/seed";

let ownerId: number;
let otherId: number;

beforeEach(() => {
  resetDatabase();
  const { owner, other } = seedUsers();
  ownerId = owner.id;
  otherId = other.id;
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
});
afterEach(() => useAuthStore.getState().logout());

const flatCatalogs = [
  {
    name: "pensamentos",
    create: (name: string, userId: number | null, orderIndex = 0) =>
      testDb
        .insert(thoughts)
        .values({ name, userId, orderIndex })
        .returning()
        .get(),
    list: ThoughtRepository.findMany.bind(ThoughtRepository),
    search: ThoughtRepository.search.bind(ThoughtRepository),
    find: ThoughtRepository.findById.bind(ThoughtRepository),
    rename: (id: number) => ThoughtRepository.update(id, { name: "Renomeado" }),
    remove: (id: number) => ThoughtRepository.delete([id]),
  },
  {
    name: "humores",
    create: (name: string, userId: number | null, _orderIndex = 0) =>
      testDb
        .insert(moods)
        .values({
          name,
          userId,
          label: name,
          icon: "smile",
          color: "#000",
          border: "#fff",
        })
        .returning()
        .get(),
    list: MoodRepository.findMany.bind(MoodRepository),
    search: MoodRepository.search.bind(MoodRepository),
    find: MoodRepository.findById.bind(MoodRepository),
    rename: (id: number) => MoodRepository.update(id, { name: "Renomeado" }),
    remove: MoodRepository.delete.bind(MoodRepository),
  },
];

for (const catalog of flatCatalogs) {
  describe(catalog.name, () => {
    test("lista os itens da conta antes dos padrões, sem dados de outra conta", async () => {
      const standard = catalog.create("Padrão", null);
      const own = catalog.create("Meu item", ownerId);
      catalog.create("Privado", otherId);
      const deleted = catalog.create("Apagado", ownerId);
      await catalog.remove(deleted.id);

      expect((await catalog.list()).map((item) => item.id)).toEqual([
        own.id,
        standard.id,
      ]);
      expect(await catalog.find(deleted.id)).toBeUndefined();
      expect(await catalog.find(9999)).toBeUndefined();
    });

    test("busca ignora espaços externos e filtra nome e conta", async () => {
      const match = catalog.create("Caminhada", ownerId);
      catalog.create("Outro", null);
      catalog.create("Caminhada privada", otherId);
      expect(
        (await catalog.search("  CAMINHADA  ")).map((item) => item.id),
      ).toEqual([match.id]);
      expect(await catalog.search("inexistente")).toEqual([]);
    });

    test("altera e apaga itens personalizados sem permitir alterações nos padrões", async () => {
      const standard = catalog.create("Padrão", null);
      const own = catalog.create("Personalizado", ownerId);
      expect(catalog.rename(own.id)).toMatchObject({
        id: own.id,
        name: "Renomeado",
      });
      expect(() => catalog.rename(standard.id)).toThrow(DatabaseException);
      expect(() => catalog.rename(9999)).toThrow(DatabaseException);
      expect(await catalog.remove(standard.id)).toEqual([]);
      expect(await catalog.remove(own.id)).toMatchObject([
        { id: own.id, deletedAt: expect.any(Date) },
      ]);
      expect(await catalog.find(own.id)).toBeUndefined();
      expect(await catalog.find(standard.id)).toBeDefined();
    });
  });
}

const groupedCatalogs = [
  {
    name: "emoções",
    type: "emotion" as const,
    create: (name: string, userId: number | null, categoryId: number) =>
      testDb
        .insert(emotions)
        .values({ name, userId, categoryId })
        .returning()
        .get(),
    groups: EmotionRepository.search.bind(EmotionRepository),
    list: async () =>
      (await EmotionRepository.findMany()).flatMap((group) => group.emotions),
    search: async (query: string, categoryId?: number) =>
      (await EmotionRepository.search(query, categoryId)).flatMap(
        (group) => group.emotions,
      ),
    find: EmotionRepository.findById.bind(EmotionRepository),
    rename: (id: number) => EmotionRepository.update(id, { name: "Renomeado" }),
    remove: EmotionRepository.delete.bind(EmotionRepository),
    uncategorized: () => EmotionRepository.findUncategorized(),
  },
  {
    name: "reações",
    type: "reaction" as const,
    create: (name: string, userId: number | null, categoryId: number) =>
      testDb
        .insert(reactions)
        .values({ name, userId, categoryId })
        .returning()
        .get(),
    groups: ReactionRepository.search.bind(ReactionRepository),
    list: async () =>
      (await ReactionRepository.findMany()).flatMap((group) => group.reactions),
    search: async (query: string, categoryId?: number) =>
      (await ReactionRepository.search(query, categoryId)).flatMap(
        (group) => group.reactions,
      ),
    find: ReactionRepository.findById.bind(ReactionRepository),
    rename: (id: number) =>
      ReactionRepository.update(id, { name: "Renomeado" }),
    remove: ReactionRepository.delete.bind(ReactionRepository),
    uncategorized: () => ReactionRepository.findUncategorized(),
  },
  {
    name: "comportamentos",
    type: "behavior" as const,
    create: (name: string, userId: number | null, categoryId: number) =>
      testDb
        .insert(behaviors)
        .values({ name, userId, categoryId })
        .returning()
        .get(),
    groups: BehaviorRepository.search.bind(BehaviorRepository),
    list: async () =>
      (await BehaviorRepository.findMany()).flatMap((group) => group.behaviors),
    search: async (query: string, categoryId?: number) =>
      (await BehaviorRepository.search(query, categoryId)).flatMap(
        (group) => group.behaviors,
      ),
    find: BehaviorRepository.findById.bind(BehaviorRepository),
    rename: (id: number) =>
      BehaviorRepository.update(id, { name: "Renomeado" }),
    remove: BehaviorRepository.delete.bind(BehaviorRepository),
    uncategorized: () => BehaviorRepository.findUncategorized(),
  },
];

for (const catalog of groupedCatalogs) {
  describe(catalog.name, () => {
    test("agrupa itens próprios e padrões sem expor itens de outra conta", async () => {
      const ownCategory = CategoryRepository.create({
        name: "Minha categoria",
        type: catalog.type,
        userId: ownerId,
      });
      const standardCategory = testDb
        .insert(categories)
        .values({ name: "Padrão", type: catalog.type })
        .returning()
        .get();
      const standard = catalog.create("Padrão", null, standardCategory.id);
      const own = catalog.create("Meu item", ownerId, ownCategory.id);
      const inDefault = catalog.create(
        "Personalizado",
        ownerId,
        standardCategory.id,
      );
      catalog.create("Privado", otherId, standardCategory.id);
      const removed = catalog.create("Apagado", ownerId, ownCategory.id);
      catalog.remove([removed.id]);

      expect((await catalog.list()).map((item) => item.id)).toEqual([
        own.id,
        standard.id,
        inDefault.id,
      ]);
      expect(await catalog.find(own.id)).toMatchObject({
        category: { id: ownCategory.id },
      });
      expect(await catalog.find(removed.id)).toBeUndefined();
    });

    test("busca filtra o texto, a categoria e remove grupos vazios", async () => {
      const first = CategoryRepository.create({
        name: "Primeira",
        type: catalog.type,
      });
      const second = CategoryRepository.create({
        name: "Segunda",
        type: catalog.type,
      });
      const match = catalog.create("Caminhada", ownerId, first.id);
      catalog.create("Outra atividade", ownerId, first.id);
      catalog.create("Caminhada", ownerId, second.id);

      expect(
        (await catalog.search("  CAMINHADA  ", first.id)).map(
          (item) => item.id,
        ),
      ).toEqual([match.id]);
      expect(await catalog.groups("inexistente")).toEqual([]);
      expect(await catalog.groups("")).toHaveLength(2);
    });

    test("move para sem categoria os itens de uma categoria apagada", async () => {
      const category = CategoryRepository.create({
        name: "Descartar",
        type: catalog.type,
        userId: ownerId,
      });
      const item = catalog.create("Item", ownerId, category.id);
      CategoryRepository.delete(category.id);
      expect(await catalog.list()).toEqual([]);
      expect(catalog.uncategorized()).toMatchObject([
        { id: item.id, categoryId: null },
      ]);
    });

    test("protege padrões e restringe exclusão em lote à conta informada", async () => {
      const category = testDb
        .insert(categories)
        .values({ name: "Padrão", type: catalog.type })
        .returning()
        .get();
      const standard = catalog.create("Padrão", null, category.id);
      const own = catalog.create("Meu", ownerId, category.id);
      const other = catalog.create("Privado", otherId, category.id);
      catalog.rename(own.id);
      expect(
        (await catalog.search("Renomeado")).map((item) => item.id),
      ).toEqual([own.id]);
      expect(() => catalog.rename(standard.id)).toThrow(DatabaseException);
      expect(() => catalog.rename(9999)).toThrow(DatabaseException);

      expect(catalog.remove([standard.id, own.id, other.id])).toMatchObject([
        { id: own.id },
      ]);
      expect(await catalog.find(standard.id)).toBeDefined();
      expect(await catalog.find(other.id)).toBeUndefined();
      expect(await catalog.find(own.id)).toBeUndefined();
      expect(catalog.remove([])).toEqual([]);
    });
  });
}

describe("categorias", () => {
  test("filtra por conta e tipo, com itens próprios antes dos padrões", async () => {
    const standard = testDb
      .insert(categories)
      .values({ name: "Padrão", type: "emotion" })
      .returning()
      .get();
    const own = CategoryRepository.create({
      name: "Minha",
      type: "emotion",
      userId: ownerId,
    });
    testDb
      .insert(categories)
      .values({ name: "Privada", type: "emotion", userId: otherId })
      .run();
    CategoryRepository.create({ name: "Outro tipo", type: "behavior" });
    expect(
      (await CategoryRepository.findMany("emotion")).map((item) => item.id),
    ).toEqual([own.id, standard.id]);
    expect(await CategoryRepository.findMany()).toHaveLength(3);
  });

  test("ordena categorias por orderIndex e depois por ID", async () => {
    const last = CategoryRepository.create({
      name: "Última",
      type: "emotion",
      userId: ownerId,
      orderIndex: 10,
    });
    const first = CategoryRepository.create({
      name: "Primeira",
      type: "emotion",
      userId: ownerId,
      orderIndex: 1,
    });
    const second = CategoryRepository.create({
      name: "Segunda",
      type: "emotion",
      userId: ownerId,
      orderIndex: 1,
    });
    expect(
      (await CategoryRepository.findMany()).map((item) => item.id),
    ).toEqual([first.id, second.id, last.id]);
  });

  test("normaliza o nome e rejeita categoria sem nome", () => {
    expect(
      CategoryRepository.create({
        name: "  Pessoal  ",
        type: "emotion",
        userId: ownerId,
      }).name,
    ).toBe("Pessoal");
    expect(() =>
      CategoryRepository.create({ name: "  ", type: "emotion" }),
    ).toThrow(z.ZodError);
    expect(() =>
      ThoughtRepository.create({ name: "  ", userId: ownerId }),
    ).toThrow(z.ZodError);
  });

  test("busca por nome sem incluir categorias apagadas", async () => {
    const own = CategoryRepository.create({
      name: "Alegria",
      type: "emotion",
      userId: ownerId,
    });
    const deleted = CategoryRepository.create({
      name: "Alegria antiga",
      type: "emotion",
      userId: ownerId,
    });
    CategoryRepository.delete(deleted.id);
    expect(
      (await CategoryRepository.search("  ALEGRIA  ")).map((item) => item.id),
    ).toEqual([own.id]);
    expect(await CategoryRepository.findById(deleted.id)).toBeUndefined();
  });

  test("permite alterar e excluir personalizadas, mas protege as categorias padrão", async () => {
    const own = CategoryRepository.create({
      name: "Minha",
      type: "emotion",
      userId: ownerId,
    });
    const standard = testDb
      .insert(categories)
      .values({ name: "Padrão", type: "emotion" })
      .returning()
      .get();
    expect(CategoryRepository.update(own.id, { name: "Nova" }).name).toBe(
      "Nova",
    );
    expect(() =>
      CategoryRepository.update(standard.id, { name: "Nova" }),
    ).toThrow(DatabaseException);
    expect(() => CategoryRepository.update(9999, { name: "Nova" })).toThrow(
      DatabaseException,
    );
    expect(CategoryRepository.delete(standard.id)).toEqual([]);
    expect(CategoryRepository.delete(own.id)).toMatchObject([
      { id: own.id, deletedAt: expect.any(Date) },
    ]);
    expect(await CategoryRepository.findById(own.id)).toBeUndefined();
  });
});
