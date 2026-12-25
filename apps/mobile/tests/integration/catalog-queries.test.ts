import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import {
  MutationObserver,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import { createQueryClient } from "../../src/lib/query-client";
import { behaviorKeys } from "../../src/queries/behaviors/keys";
import { behaviorMutations } from "../../src/queries/behaviors/mutations";
import { behaviorQueries } from "../../src/queries/behaviors/queries";
import { categoryKeys } from "../../src/queries/categories/keys";
import { categoryMutations } from "../../src/queries/categories/mutations";
import { categoryQueries } from "../../src/queries/categories/queries";
import { emotionKeys } from "../../src/queries/emotions/keys";
import { emotionMutations } from "../../src/queries/emotions/mutations";
import { emotionQueries, hasEmotion } from "../../src/queries/emotions/queries";
import { moodKeys } from "../../src/queries/moods/keys";
import { moodQueries } from "../../src/queries/moods/queries";
import { reactionKeys } from "../../src/queries/reactions/keys";
import { reactionMutations } from "../../src/queries/reactions/mutations";
import { reactionQueries } from "../../src/queries/reactions/queries";
import { thoughtKeys } from "../../src/queries/thoughts/keys";
import { thoughtMutations } from "../../src/queries/thoughts/mutations";
import { thoughtQueries } from "../../src/queries/thoughts/queries";
import { BehaviorRepository } from "../../src/repositories/behavior-repository";
import { CategoryRepository } from "../../src/repositories/category-repository";
import { EmotionRepository } from "../../src/repositories/emotion-repository";
import { MoodRepository } from "../../src/repositories/mood-repository";
import { ReactionRepository } from "../../src/repositories/reaction-repository";
import { ThoughtRepository } from "../../src/repositories/thought-repository";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase, testDb } from "../helpers/database";
import { categories, thoughts } from "../../src/lib/db/schema";
import { behaviorCreateFormSchema } from "../../src/lib/db/zod/schemas/behavior/index.schema";
import { useAuthStore } from "../../src/stores/auth-store";
import { seedUsers } from "../helpers/seed";

let client: QueryClient;
let ownerId: number;
const subscriptions: (() => void)[] = [];

beforeEach(() => {
  resetDatabase();
  const { owner } = seedUsers();
  ownerId = owner.id;
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
  client = createQueryClient();
});

afterEach(() => {
  subscriptions.splice(0).forEach((unsubscribe) => unsubscribe());
  client.clear();
  useToastStore.getState().dismiss();
  mock.restore();
  useAuthStore.getState().logout();
});

const catalogs = [
  {
    name: "pensamentos",
    key: thoughtKeys.all,
    create: (name: string) =>
      ThoughtRepository.create({ name, userId: ownerId }),
    load: (query = "") => client.fetchQuery(thoughtQueries.list(query)),
    fail: () =>
      spyOn(ThoughtRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
  {
    name: "humores",
    key: moodKeys.all,
    create: (name: string) =>
      MoodRepository.create({
        name,
        label: name,
        userId: ownerId,
        icon: "smile",
        color: "#000",
        border: "#fff",
      }),
    load: (query = "") => client.fetchQuery(moodQueries.list(query)),
    fail: () =>
      spyOn(MoodRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
  {
    name: "categorias",
    key: categoryKeys.all,
    create: (name: string) =>
      CategoryRepository.create({ name, type: "emotion", userId: ownerId }),
    load: (query = "") => client.fetchQuery(categoryQueries.list(query)),
    fail: () =>
      spyOn(CategoryRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
  {
    name: "emoções",
    key: emotionKeys.all,
    create: (name: string) => {
      const category = CategoryRepository.create({
        name,
        type: "emotion",
        userId: ownerId,
      });
      return EmotionRepository.create({
        name,
        categoryId: category.id,
        userId: ownerId,
      });
    },
    load: async (query = "") =>
      (await client.fetchQuery(emotionQueries.list(query))).flatMap(
        (category) => category.emotions,
      ),
    fail: () =>
      spyOn(EmotionRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
  {
    name: "reações",
    key: reactionKeys.all,
    create: (name: string) => {
      const category = CategoryRepository.create({
        name,
        type: "reaction",
        userId: ownerId,
      });
      return ReactionRepository.create({
        name,
        categoryId: category.id,
        userId: ownerId,
      });
    },
    load: async (query = "") =>
      (await client.fetchQuery(reactionQueries.list(query))).flatMap(
        (category) => category.reactions,
      ),
    fail: () =>
      spyOn(ReactionRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
  {
    name: "comportamentos",
    key: behaviorKeys.all,
    create: (name: string) => {
      const category = CategoryRepository.create({
        name,
        type: "behavior",
        userId: ownerId,
      });
      return BehaviorRepository.create({
        name,
        categoryId: category.id,
        userId: ownerId,
      });
    },
    load: async (query = "") =>
      (await client.fetchQuery(behaviorQueries.list(query))).flatMap(
        (category) => category.behaviors,
      ),
    fail: () =>
      spyOn(BehaviorRepository, "search").mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      }),
  },
];

for (const catalog of catalogs) {
  describe(`cache de ${catalog.name}`, () => {
    test("separa listagem e buscas e normaliza espaços na chave", async () => {
      const first = catalog.create("Primeiro");
      const second = catalog.create("Segundo");
      expect((await catalog.load()).map((item) => item.id)).toEqual([
        first.id,
        second.id,
      ]);
      expect(
        (await catalog.load("  Segundo  ")).map((item) => item.id),
      ).toEqual([second.id]);
      expect((await catalog.load("Segundo")).map((item) => item.id)).toEqual([
        second.id,
      ]);
      expect(await catalog.load("inexistente")).toEqual([]);
    });

    test("reutiliza dados válidos sem fazer uma nova consulta", async () => {
      catalog.create("Persistido");
      const first = await catalog.load();
      const find = catalog.fail();
      expect(await catalog.load()).toEqual(first);
      expect(find).not.toHaveBeenCalled();
    });

    test("preserva o cache anterior e apresenta falha de uma revalidação", async () => {
      catalog.create("Preservar");
      await catalog.load();
      const snapshots = client.getQueriesData({
        queryKey: catalog.key(ownerId),
      });
      await client.invalidateQueries({ queryKey: catalog.key(ownerId) });
      catalog.fail();
      await expect(catalog.load()).rejects.toThrow("Falha SQLite");
      expect(client.getQueriesData({ queryKey: catalog.key(ownerId) })).toEqual(
        snapshots,
      );
      expect(useToastStore.getState().currentToast?.type).toBe("error");
    });
  });
}

describe("filtros e mutations dos catálogos", () => {
  test("reconhece emoções pelo nome completo sem diferenciar maiúsculas ou espaços externos", async () => {
    const category = CategoryRepository.create({
      name: "Pessoal",
      type: "emotion",
      userId: ownerId,
    });
    EmotionRepository.create({
      name: "Alívio",
      categoryId: category.id,
      userId: ownerId,
    });
    const emotions = await client.fetchQuery(emotionQueries.list());

    expect(hasEmotion(emotions, "  ALÍVIO  ")).toBe(true);
    expect(hasEmotion(emotions, "Alí")).toBe(false);
    expect(hasEmotion([], "Alívio")).toBe(false);
  });

  test("catálogos locais já estão disponíveis no primeiro snapshot sem cache", () => {
    const created = ThoughtRepository.create({
      name: "Disponível agora",
      userId: ownerId,
    });
    const observer = new QueryObserver(client, thoughtQueries.list());
    expect(observer.getCurrentResult().data).toEqual([created]);
    expect(observer.getCurrentResult().isPending).toBe(false);
  });

  test("inclui tipo e categoria nos identificadores das consultas", () => {
    expect(categoryQueries.list("", "emotion").queryKey).not.toEqual(
      categoryQueries.list("", "behavior").queryKey,
    );
    expect(emotionQueries.list("", 1).queryKey).not.toEqual(
      emotionQueries.list("", 2).queryKey,
    );
    expect(reactionQueries.list("", 1).queryKey).not.toEqual(
      reactionQueries.list("", 2).queryKey,
    );
    expect(behaviorQueries.list("", 1).queryKey).not.toEqual(
      behaviorQueries.list("", 2).queryKey,
    );
  });

  test("criar uma categoria invalida também os catálogos agrupados", async () => {
    const categories = categoryQueries.list("", "emotion");
    const emotions = emotionQueries.list();
    const reactions = reactionQueries.list();
    const behaviors = behaviorQueries.list();
    await Promise.all([
      client.fetchQuery(categories),
      client.fetchQuery(emotions),
      client.fetchQuery(reactions),
      client.fetchQuery(behaviors),
    ]);
    const created = await new MutationObserver(
      client,
      categoryMutations.create(),
    ).mutate({ name: "Minha", type: "emotion" });
    expect(client.getQueryState(categories.queryKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(emotions.queryKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(reactions.queryKey)?.isInvalidated).toBe(true);
    expect(client.getQueryState(behaviors.queryKey)?.isInvalidated).toBe(true);
    expect(await client.fetchQuery(categories)).toMatchObject([
      { id: created.id, userId: ownerId },
    ]);
  });

  test("excluir uma categoria atualiza consultas ativas sem chamadas manuais da view", async () => {
    const own = CategoryRepository.create({
      name: "Minha",
      type: "emotion",
      userId: ownerId,
    });
    const observer = new QueryObserver(
      client,
      categoryQueries.list("", "emotion"),
    );
    subscriptions.push(observer.subscribe(() => {}));
    await observer.refetch();
    await new MutationObserver(client, categoryMutations.remove()).mutate(
      own.id,
    );
    expect(observer.getCurrentResult().data).toEqual([]);
  });

  test("renomear uma categoria atualiza as listas abertas e preserva as padrões", async () => {
    const own = CategoryRepository.create({ name: "Antes", type: "emotion" });
    const standard = testDb
      .insert(categories)
      .values({ name: "Padrão", type: "emotion" })
      .returning()
      .get();
    const groups = new QueryObserver(client, emotionQueries.list());
    subscriptions.push(groups.subscribe(() => {}));
    const update = new MutationObserver(client, categoryMutations.update());
    await update.mutate({ id: own.id, data: { name: " Depois " } });
    await expect(
      update.mutate({ id: standard.id, data: { name: "Mudou" } }),
    ).rejects.toThrow();
    expect(
      groups.getCurrentResult().data?.map((category) => category.name),
    ).toEqual(["Depois", "Padrão"]);
  });

  test("uma categoria padrão não é apagada e a mutation informa a falha", async () => {
    const standard = testDb
      .insert(categories)
      .values({ name: "Padrão", type: "emotion" })
      .returning()
      .get();
    await expect(
      new MutationObserver(client, categoryMutations.remove()).mutate(
        standard.id,
      ),
    ).rejects.toThrow();
    expect(await CategoryRepository.findById(standard.id)).toBeDefined();
    expect(useToastStore.getState().currentToast?.type).toBe("error");
  });

  test("categoria inválida não entra no cache nem no banco", async () => {
    await expect(
      new MutationObserver(client, categoryMutations.create()).mutate({
        name: "",
        type: "emotion",
      }),
    ).rejects.toThrow();
    expect(await client.fetchQuery(categoryQueries.list())).toEqual([]);
  });

  test("criar pensamento atualiza a consulta ativa", async () => {
    const observer = new QueryObserver(client, thoughtQueries.list());
    subscriptions.push(observer.subscribe(() => {}));
    await observer.refetch();
    const created = await new MutationObserver(
      client,
      thoughtMutations.create(),
    ).mutate({ name: "  Consegui  " });
    expect(created.name).toBe("Consegui");
    expect(observer.getCurrentResult().data).toEqual([created]);
  });

  test("editar pensamento preserva o id e atualiza a lista aberta", async () => {
    const { id } = ThoughtRepository.create({ name: "Antes" });
    const list = new QueryObserver(client, thoughtQueries.list());
    subscriptions.push(list.subscribe(() => {}));
    await new MutationObserver(client, thoughtMutations.update()).mutate({
      id,
      data: { name: "Depois" },
    });
    expect(list.getCurrentResult().data).toMatchObject([
      { id, name: "Depois" },
    ]);
  });

  test("excluir pensamentos atualiza a lista e preserva os padrões", async () => {
    const standard = testDb
      .insert(thoughts)
      .values({ name: "Padrão" })
      .returning()
      .get();
    const { id } = ThoughtRepository.create({ name: "Apagar" });
    const list = new QueryObserver(client, thoughtQueries.list());
    subscriptions.push(list.subscribe(() => {}));
    await new MutationObserver(client, thoughtMutations.remove()).mutate([
      id,
      standard.id,
    ]);
    expect(list.getCurrentResult().data).toEqual([standard]);
  });

  test("reações sem categoria respeitam a busca e podem ser excluídas", async () => {
    const chill = ReactionRepository.create({ name: "Arrepio" });
    ReactionRepository.create({ name: "Sorriso" });
    const loose = new QueryObserver(
      client,
      reactionQueries.uncategorized(" arrepio "),
    );
    subscriptions.push(loose.subscribe(() => {}));
    expect(loose.getCurrentResult().data).toEqual([chill]);
    await new MutationObserver(client, reactionMutations.remove()).mutate([
      chill.id,
    ]);
    expect(loose.getCurrentResult().data).toEqual([]);
  });

  test("criar e editar comportamento move o item de sem categoria para a categoria escolhida", async () => {
    const category = CategoryRepository.create({
      name: "Pessoal",
      type: "behavior",
    });
    const groups = new QueryObserver(client, behaviorQueries.list());
    const loose = new QueryObserver(client, behaviorQueries.uncategorized());
    subscriptions.push(
      groups.subscribe(() => {}),
      loose.subscribe(() => {}),
    );
    const create = new MutationObserver(client, behaviorMutations.create());
    const { id } = await create.mutate({ name: "Correr" });
    expect(loose.getCurrentResult().data).toMatchObject([
      { id, name: "Correr", userId: ownerId },
    ]);
    await new MutationObserver(client, behaviorMutations.update()).mutate({
      id,
      data: { name: "Caminhar", categoryId: category.id },
    });
    expect(loose.getCurrentResult().data).toEqual([]);
    expect(
      groups.getCurrentResult().data?.flatMap((group) => group.behaviors),
    ).toMatchObject([{ id, name: "Caminhar" }]);
    expect(
      behaviorCreateFormSchema.safeParse({ name: " " }).error?.issues,
    ).toMatchObject([{ message: "Informe o nome do comportamento" }]);
  });

  test("editar emoção move o item de sem categoria para a categoria escolhida", async () => {
    const category = CategoryRepository.create({
      name: "Pessoal",
      type: "emotion",
    });
    const { id } = EmotionRepository.create({ name: "Calma" });
    const loose = new QueryObserver(client, emotionQueries.uncategorized());
    const groups = new QueryObserver(client, emotionQueries.list());
    subscriptions.push(
      loose.subscribe(() => {}),
      groups.subscribe(() => {}),
    );
    await new MutationObserver(client, emotionMutations.update()).mutate({
      id,
      data: { name: "Serenidade", categoryId: category.id },
    });
    expect(loose.getCurrentResult().data).toEqual([]);
    expect(groups.getCurrentResult().data).toMatchObject([
      { emotions: [{ id, name: "Serenidade" }] },
    ]);
  });

  test("editar reação permite remover a categoria", async () => {
    const category = CategoryRepository.create({
      name: "Corpo",
      type: "reaction",
    });
    const { id } = ReactionRepository.create({
      name: "Frio",
      categoryId: category.id,
    });
    const loose = new QueryObserver(client, reactionQueries.uncategorized());
    const groups = new QueryObserver(client, reactionQueries.list());
    subscriptions.push(
      loose.subscribe(() => {}),
      groups.subscribe(() => {}),
    );
    await new MutationObserver(client, reactionMutations.update()).mutate({
      id,
      data: { name: "Arrepio", categoryId: null },
    });
    expect(groups.getCurrentResult().data).toMatchObject([{ reactions: [] }]);
    expect(loose.getCurrentResult().data).toMatchObject([
      { id, name: "Arrepio", categoryId: null },
    ]);
  });

  test("pensamento inválido preserva o último resultado válido", async () => {
    const created = ThoughtRepository.create({
      name: "Preservar",
      userId: ownerId,
    });
    const options = thoughtQueries.list();
    await client.fetchQuery(options);
    await expect(
      new MutationObserver(client, thoughtMutations.create()).mutate({
        name: " ",
      }),
    ).rejects.toThrow();
    expect(client.getQueryData(options.queryKey)).toEqual([created]);
  });

  test("criar emoção com e sem categoria atualiza as consultas e reconhece duplicatas", async () => {
    const category = CategoryRepository.create({
      name: "Pessoal",
      type: "emotion",
      userId: ownerId,
    });
    const categorizedObserver = new QueryObserver(
      client,
      emotionQueries.list(),
    );
    const uncategorizedObserver = new QueryObserver(
      client,
      emotionQueries.uncategorized(),
    );
    subscriptions.push(
      categorizedObserver.subscribe(() => {}),
      uncategorizedObserver.subscribe(() => {}),
    );
    await Promise.all([
      categorizedObserver.refetch(),
      uncategorizedObserver.refetch(),
    ]);

    const categorized = await new MutationObserver(
      client,
      emotionMutations.create(),
    ).mutate({ name: "  Serenidade  ", categoryId: category.id });
    const uncategorized = await new MutationObserver(
      client,
      emotionMutations.create(),
    ).mutate({ name: "  Alívio  ", categoryId: null });

    expect(categorized.name).toBe("Serenidade");
    expect(uncategorized.name).toBe("Alívio");
    expect(
      categorizedObserver
        .getCurrentResult()
        .data?.flatMap((group) => group.emotions),
    ).toEqual([categorized]);
    expect(uncategorizedObserver.getCurrentResult().data).toEqual([
      uncategorized,
    ]);
    expect(
      hasEmotion(
        categorizedObserver.getCurrentResult().data ?? [],
        "  alívio  ",
        uncategorizedObserver.getCurrentResult().data,
      ),
    ).toBe(true);

    await expect(
      new MutationObserver(client, emotionMutations.create()).mutate({
        name: "  ",
        categoryId: null,
      }),
    ).rejects.toThrow();
    expect(useToastStore.getState().currentToast?.type).toBe("error");
    expect(uncategorizedObserver.getCurrentResult().data).toEqual([
      uncategorized,
    ]);
  });

  test("criar reações atualiza as listas com e sem categoria", async () => {
    const category = CategoryRepository.create({
      name: "Corpo",
      type: "reaction",
    });
    const groups = new QueryObserver(client, reactionQueries.list());
    const loose = new QueryObserver(client, reactionQueries.uncategorized());
    subscriptions.push(
      groups.subscribe(() => {}),
      loose.subscribe(() => {}),
    );
    const create = new MutationObserver(client, reactionMutations.create());
    const smile = await create.mutate({
      name: "Sorriso",
      categoryId: category.id,
    });
    const chill = await create.mutate({
      name: "  Arrepio  ",
      categoryId: null,
    });

    expect(
      groups.getCurrentResult().data?.flatMap((group) => group.reactions),
    ).toEqual([smile]);
    expect(chill.name).toBe("Arrepio");
    expect(loose.getCurrentResult().data).toEqual([chill]);
    await expect(create.mutate({ name: " " })).rejects.toThrow();
  });

  test.each(["emotion", "reaction", "behavior"] as const)(
    "exclusão de %s usa a conta e invalida seu catálogo",
    async (type) => {
      const category = CategoryRepository.create({
        name: "Pessoal",
        type,
        userId: ownerId,
      });
      if (type === "emotion") {
        const item = EmotionRepository.create({
          name: "Alívio",
          categoryId: category.id,
          userId: ownerId,
        });
        const options = emotionQueries.list();
        await client.fetchQuery(options);
        await new MutationObserver(client, emotionMutations.remove()).mutate([
          item.id,
        ]);
        expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(
          true,
        );
        expect(
          (await client.fetchQuery(options)).flatMap((group) => group.emotions),
        ).toEqual([]);
      } else if (type === "reaction") {
        const item = ReactionRepository.create({
          name: "Sorriso",
          categoryId: category.id,
          userId: ownerId,
        });
        const options = reactionQueries.list();
        await client.fetchQuery(options);
        await new MutationObserver(client, reactionMutations.remove()).mutate([
          item.id,
        ]);
        expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(
          true,
        );
        expect(
          (await client.fetchQuery(options)).flatMap(
            (group) => group.reactions,
          ),
        ).toEqual([]);
      } else {
        const item = BehaviorRepository.create({
          name: "Caminhar",
          categoryId: category.id,
          userId: ownerId,
        });
        const options = behaviorQueries.list();
        await client.fetchQuery(options);
        await new MutationObserver(client, behaviorMutations.remove()).mutate([
          item.id,
        ]);
        expect(client.getQueryState(options.queryKey)?.isInvalidated).toBe(
          true,
        );
        expect(
          (await client.fetchQuery(options)).flatMap(
            (group) => group.behaviors,
          ),
        ).toEqual([]);
      }
    },
  );
});
