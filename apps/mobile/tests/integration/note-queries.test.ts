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
  InfiniteQueryObserver,
  MutationObserver,
  onlineManager,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { createQueryClient } from "../../src/lib/query-client";
import { noteKeys } from "../../src/queries/notes/keys";
import { noteMutations } from "../../src/queries/notes/mutations";
import { noteQueries } from "../../src/queries/notes/queries";
import { selectRepost } from "../../src/queries/notes/repost";
import { AuthRepository } from "../../src/repositories/auth-repository";
import { NoteRepository } from "../../src/repositories/note-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { useEditNoteCacheStore } from "../../src/stores/edit-note-cache-store";
import { useFeedFilterStore } from "../../src/stores/feed-filter-store";
import { useNewNoteCacheStore } from "../../src/stores/new-note-cache-store";
import { useReplyNoteCacheStore } from "../../src/stores/reply-note-cache-store";
import { useRepostNoteCacheStore } from "../../src/stores/repost-note-cache-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase, testDb } from "../helpers/database";
import { behaviors, moods, noteReposts, notes } from "../../src/lib/db/schema";
import { makeNote } from "../helpers/fixtures";
import { seedUsers } from "../helpers/seed";

let client: QueryClient;
let user: User;
let other: User;
const subscriptions: (() => void)[] = [];
const drafts = [
  useNewNoteCacheStore,
  useEditNoteCacheStore,
  useReplyNoteCacheStore,
  useRepostNoteCacheStore,
];

beforeEach(() => {
  resetDatabase();
  const seeded = seedUsers();
  user = seeded.owner;
  other = seeded.other;
  client = createQueryClient();
  useAuthStore.getState().setUser({ user, isAuthenticated: true });
  drafts.forEach((store) => store.getState().clear());
});

afterEach(() => {
  subscriptions.splice(0).forEach((unsubscribe) => unsubscribe());
  client.clear();
  useToastStore.getState().dismiss();
  drafts.forEach((store) => store.getState().clear());
  useAuthStore.getState().logout();
  onlineManager.setOnline(true);
  mock.restore();
});

function createNote(content = "Registro local") {
  return NoteRepository.create({ noteType: "note", content });
}

describe("queries locais e chaves de cache", () => {
  test("detalhe sem cache já contém a nota na criação do observer", () => {
    const note = createNote();
    const options = noteQueries.findOne(note.id);
    expect(client.getQueryData(options.queryKey)).toBeUndefined();
    const observer = new QueryObserver(client, options);
    expect(observer.getCurrentResult().data).toEqual(note);
    expect(observer.getCurrentResult().isPending).toBe(false);
    expect(observer.getCurrentResult().isFetching).toBe(false);
  });

  test("feed sem cache já começa preenchido, sem estado vazio intermediário", () => {
    const note = createNote();
    const observer = new InfiniteQueryObserver(client, noteQueries.findAll());
    expect(observer.getCurrentResult().data).toEqual([note]);
    expect(observer.getCurrentResult().isPending).toBe(false);
  });

  test("busca sem cache já fornece o resultado no primeiro snapshot", () => {
    const note = createNote("Encontrar esta nota");
    const observer = new InfiniteQueryObserver(
      client,
      noteQueries.search("Encontrar"),
    );
    expect(observer.getCurrentResult().data).toEqual([note]);
    expect(observer.getCurrentResult().isPending).toBe(false);
  });

  test("falha na leitura inicial é tratada pelo fluxo de erro da query", async () => {
    const error = new Error("Falha SQLite");
    spyOn(NoteRepository, "findOne").mockImplementation(() => {
      throw error;
    });
    await expect(client.fetchQuery(noteQueries.findOne(1))).rejects.toThrow(
      error,
    );
    expect(useToastStore.getState().currentToast?.type).toBe("error");
  });

  test("consulta e grava SQLite mesmo quando o React Query está offline", async () => {
    onlineManager.setOnline(false);
    const mutation = new MutationObserver(client, noteMutations.create());
    const created = await mutation.mutate({
      noteType: "note",
      content: "Sem rede",
    });
    expect(
      await client.fetchQuery(noteQueries.findOne(created.id)),
    ).toMatchObject({ content: "Sem rede" });
  });

  test("reutiliza o cache de detalhe sem consultar o repository novamente", async () => {
    const note = createNote();
    const find = spyOn(NoteRepository, "findOne");
    await client.fetchQuery(noteQueries.findOne(note.id));
    await client.fetchQuery(noteQueries.findOne(note.id));
    expect(find).toHaveBeenCalledTimes(1);
  });

  test("deduplica consultas simultâneas do mesmo detalhe", async () => {
    const pending = Promise.withResolvers<Note | null>();
    const find = mock(() => pending.promise);
    const options = {
      ...noteQueries.findOne(42),
      initialData: undefined,
      queryFn: find,
    };
    const first = client.fetchQuery(options);
    const second = client.fetchQuery(options);
    expect(find).toHaveBeenCalledTimes(1);
    pending.resolve(makeNote({ userId: user.id }));
    expect(await first).toEqual(await second);
  });

  test("isola usuários, detalhes, feed e buscas nas chaves", () => {
    const keys = [
      noteKeys.findAll(user.id),
      noteKeys.findAll(other.id),
      noteKeys.findOne(user.id, 1),
      noteKeys.findOne(user.id, 2),
      noteKeys.search(user.id, "primeira"),
      noteKeys.search(user.id, "segunda"),
    ];
    expect(new Set(keys.map((key) => JSON.stringify(key))).size).toBe(
      keys.length,
    );
    expect(noteKeys.search(user.id, "  busca  ")).toEqual(
      noteKeys.search(user.id, "busca"),
    );
  });

  test("não entrega o detalhe de uma nota de outra conta", async () => {
    const note = createNote();
    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    expect(await client.fetchQuery(noteQueries.findOne(note.id))).toBeNull();
    expect(await client.fetchQuery(noteQueries.findOne(9999))).toBeNull();
  });

  test.each(["", "inválido", "0", "-1", "1.5"])(
    "não habilita detalhe para a rota inválida %j",
    (id) => {
      expect(noteQueries.findOne(id).enabled).toBe(false);
    },
  );

  test("uma busca vazia de resultados não reutiliza notas de outra busca", async () => {
    const note = createNote("Texto encontrado");
    expect(
      (await client.fetchInfiniteQuery(noteQueries.search("encontrado"))).pages,
    ).toEqual([[note]]);
    expect(
      (await client.fetchInfiniteQuery(noteQueries.search("inexistente")))
        .pages,
    ).toEqual([[]]);
    expect(
      (await client.fetchInfiniteQuery(noteQueries.search("  encontrado  ")))
        .pages,
    ).toEqual([[note]]);
  });

  test("listagem, detalhe e busca chamam apenas sua respectiva operação do repository", () => {
    const note = createNote("Nota para buscar");
    const list = spyOn(NoteRepository, "findAll");
    const detail = spyOn(NoteRepository, "findOne");
    const search = spyOn(NoteRepository, "search");

    new InfiniteQueryObserver(client, noteQueries.findAll());
    expect(list).toHaveBeenCalledTimes(1);
    expect(detail).not.toHaveBeenCalled();
    expect(search).not.toHaveBeenCalled();

    new QueryObserver(client, noteQueries.findOne(note.id));
    new InfiniteQueryObserver(client, noteQueries.search("   "));
    expect(detail).toHaveBeenCalledTimes(1);
    expect(search).not.toHaveBeenCalled();

    new InfiniteQueryObserver(client, noteQueries.search("buscar"));
    expect(search).toHaveBeenCalledTimes(1);
    expect(list).toHaveBeenCalledTimes(1);
    expect(detail).toHaveBeenCalledTimes(1);
  });

  test("o filtro cobre o ano e o mês inteiros e volta ao mês ao desmarcar um dia", () => {
    const january = new Date(2025, 0, 31, 23, 59);
    const december = new Date(2025, 11, 31, 23, 59);
    for (const date of [
      new Date(2025, 0, 1),
      january,
      december,
      new Date(2026, 0, 1),
    ]) {
      NoteRepository.create({ content: "Diário", date });
    }
    const filters = useFeedFilterStore.getState;
    const results = () =>
      NoteRepository.search(filters().query, filters().dateRange);
    filters().sync(user.id, user.createdAt);
    filters().updateQuery("Diário");
    filters().selectYear(january);
    expect(results()).toHaveLength(3);
    filters().selectMonth(january);
    expect(results()).toHaveLength(2);
    filters().updateCurrent(january);
    expect(results()).toHaveLength(1);
    filters().updateCurrent(january);
    expect(results()).toHaveLength(2);
    filters().reset();
    expect(filters().dateRange).toBeUndefined();
    expect(filters().query).toBe("");
  });

  test("a busca por data mantém a paginação e a busca por texto entrega todos os resultados", async () => {
    const date = new Date(2026, 0, 10, 12);
    for (let index = 0; index < 21; index++) {
      NoteRepository.create({ content: `Registro ${index}`, date });
    }
    createNote("Registro fora do intervalo");
    const dateRange = {
      start: new Date(2026, 0, 10),
      end: new Date(2026, 0, 10, 23, 59),
    };
    const byDate = new InfiniteQueryObserver(
      client,
      noteQueries.search("", dateRange),
    );
    expect(byDate.getCurrentResult().data).toHaveLength(20);
    expect(byDate.getCurrentResult().hasNextPage).toBe(true);
    await byDate.fetchNextPage();
    expect(byDate.getCurrentResult().data).toHaveLength(21);
    expect(byDate.getCurrentResult().hasNextPage).toBe(false);

    const byText = new InfiniteQueryObserver(
      client,
      noteQueries.search("Registro", dateRange),
    );
    expect(byText.getCurrentResult().data).toHaveLength(21);
    expect(byText.getCurrentResult().hasNextPage).toBe(false);
  });

  test("erros locais não são repetidos automaticamente e são apresentados ao usuário", async () => {
    const error = new Error("SQLITE_BUSY");
    const find = spyOn(NoteRepository, "findOne").mockImplementation(() => {
      throw error;
    });
    await expect(
      client.fetchQuery({ ...noteQueries.findOne(1), initialData: undefined }),
    ).rejects.toThrow(error);
    expect(find).toHaveBeenCalledTimes(1);
    expect(useToastStore.getState().currentToast?.type).toBe("error");
  });

  test("uma consulta com erro mantém o último dado válido no cache", async () => {
    const note = createNote();
    const options = noteQueries.findOne(note.id);
    await client.fetchQuery(options);
    await client.invalidateQueries({ queryKey: options.queryKey });
    spyOn(NoteRepository, "findOne").mockImplementationOnce(() => {
      throw new Error("Falha SQLite");
    });
    await expect(client.fetchQuery(options)).rejects.toThrow();
    expect(client.getQueryData(options.queryKey)).toEqual(note);
  });
});

describe("paginação", () => {
  test("carrega páginas de 20 itens e encerra na página incompleta", async () => {
    const first = Array.from({ length: 20 }, (_, id) =>
      makeNote({ id, userId: user.id }),
    );
    const last = [makeNote({ id: 21, userId: user.id })];
    const find = spyOn(NoteRepository, "findAll")
      .mockReturnValueOnce(first)
      .mockReturnValueOnce(last);
    const observer = new InfiniteQueryObserver(client, {
      ...noteQueries.findAll(),
      initialData: undefined,
    });
    subscriptions.push(observer.subscribe(() => {}));
    await observer.refetch();
    expect(observer.getCurrentResult().hasNextPage).toBe(true);
    await observer.fetchNextPage();
    expect(find).toHaveBeenNthCalledWith(1, { limit: 20, offset: 0 });
    expect(find).toHaveBeenNthCalledWith(2, { limit: 20, offset: 20 });
    expect(observer.getCurrentResult().data).toEqual([...first, ...last]);
    expect(observer.getCurrentResult().hasNextPage).toBe(false);
    await observer.fetchNextPage();
    expect(find).toHaveBeenCalledTimes(2);
  });

  test("uma página vazia encerra um feed que tinha exatamente 20 registros", async () => {
    spyOn(NoteRepository, "findAll")
      .mockReturnValueOnce(
        Array.from({ length: 20 }, (_, id) =>
          makeNote({ id, userId: user.id }),
        ),
      )
      .mockReturnValueOnce([]);
    const observer = new InfiniteQueryObserver(client, {
      ...noteQueries.findAll(),
      initialData: undefined,
    });
    subscriptions.push(observer.subscribe(() => {}));
    await observer.refetch();
    await observer.fetchNextPage();
    expect(observer.getCurrentResult().hasNextPage).toBe(false);
    expect(observer.getCurrentResult().data).toHaveLength(20);
  });

  test("falha de uma página seguinte preserva as páginas anteriores", async () => {
    const notes = Array.from({ length: 20 }, (_, id) =>
      makeNote({ id, userId: user.id }),
    );
    spyOn(NoteRepository, "findAll")
      .mockReturnValueOnce(notes)
      .mockImplementationOnce(() => {
        throw new Error("Falha SQLite");
      });
    const observer = new InfiniteQueryObserver(client, {
      ...noteQueries.findAll(),
      initialData: undefined,
    });
    subscriptions.push(observer.subscribe(() => {}));
    await observer.refetch();
    await observer.fetchNextPage();
    expect(observer.getCurrentResult().data).toEqual(notes);
    expect(observer.getCurrentResult().isFetching).toBe(false);
    expect(observer.getCurrentResult().isFetchNextPageError).toBe(true);
  });

  test("profileData pagina threads, guardados e mídias em blocos de 20 itens", async () => {
    AuthRepository.updateProfile({ avatarUrl: "file:///avatar.png" });
    for (let i = 0; i < 21; i++) {
      const root = NoteRepository.create({
        content: `Nota ${i}`,
        liked: i % 2 === 0,
        noteImages: [`file:///img-${i}.png`],
      });
      NoteRepository.reply(root.id, { content: `Resposta ${i}` });
    }

    const observer = new InfiniteQueryObserver(
      client,
      noteQueries.profileData(),
    );
    subscriptions.push(observer.subscribe(() => {}));

    expect(observer.getCurrentResult().data?.notes).toHaveLength(20);
    expect(observer.getCurrentResult().data?.threads).toHaveLength(20);
    expect(observer.getCurrentResult().data?.media).toHaveLength(20);
    expect(observer.getCurrentResult().hasNextPage).toBe(true);

    await observer.fetchNextPage();

    expect(observer.getCurrentResult().data?.notes).toHaveLength(21);
    expect(observer.getCurrentResult().data?.threads).toHaveLength(21);
    expect(observer.getCurrentResult().data?.liked).toHaveLength(11);
    expect(observer.getCurrentResult().data?.media).toHaveLength(22);
    expect(observer.getCurrentResult().hasNextPage).toBe(false);
  });
});

describe("mutations e rascunhos dedicados", () => {
  test("a query da edição entrega a nota já no primeiro snapshot sem alterar rascunhos", () => {
    const note = createNote();
    useNewNoteCacheStore.getState().update({ content: "Manter nova nota" });
    useEditNoteCacheStore.getState().update({ content: "Preservar edição" });

    const observer = new QueryObserver(client, noteQueries.findOne(note.id));
    expect(observer.getCurrentResult().data).toEqual(note);
    expect(useNewNoteCacheStore.getState().note.content).toBe(
      "Manter nova nota",
    );
    expect(useEditNoteCacheStore.getState().note.content).toBe(
      "Preservar edição",
    );
  });

  test("criação invalida o feed e a busca ativos", async () => {
    const feed = new InfiniteQueryObserver(client, noteQueries.findAll());
    const search = new InfiniteQueryObserver(
      client,
      noteQueries.search("Nova"),
    );
    subscriptions.push(
      feed.subscribe(() => {}),
      search.subscribe(() => {}),
    );
    await Promise.all([feed.refetch(), search.refetch()]);
    const created = await new MutationObserver(
      client,
      noteMutations.create(),
    ).mutate({ noteType: "note", content: "Nova nota" });
    expect(feed.getCurrentResult().data).toEqual([created]);
    expect(search.getCurrentResult().data).toEqual([created]);
  });

  test("editar atualiza os detalhes e buscas observados sem sincronização manual", async () => {
    const note = createNote();
    const detail = new QueryObserver(client, noteQueries.findOne(note.id));
    const search = new InfiniteQueryObserver(
      client,
      noteQueries.search("Editada"),
    );
    subscriptions.push(
      detail.subscribe(() => {}),
      search.subscribe(() => {}),
    );
    await Promise.all([detail.refetch(), search.refetch()]);
    await new MutationObserver(client, noteMutations.update()).mutate({
      noteId: note.id,
      data: { content: "Editada", liked: true },
    });
    expect(detail.getCurrentResult().data).toMatchObject({
      content: "Editada",
      liked: true,
    });
    expect(search.getCurrentResult().data).toMatchObject([
      { id: note.id, content: "Editada" },
    ]);
  });

  test("criar pelo rascunho limpa apenas o rascunho da nova nota", async () => {
    useNewNoteCacheStore
      .getState()
      .update({ content: "Nova nota", noteImages: ["file:///foto.jpg"] });
    useReplyNoteCacheStore.getState().update({ content: "Preservar resposta" });
    const note = await new MutationObserver(
      client,
      noteMutations.createDraft(),
    ).mutate();
    expect(note).toMatchObject({
      noteType: "note",
      content: "Nova nota",
      noteImages: [{ imageUrl: "file:///foto.jpg" }],
    });
    expect(useNewNoteCacheStore.getState().expiresAt).toBe(0);
    expect(useReplyNoteCacheStore.getState().note.content).toBe(
      "Preservar resposta",
    );
  });

  test("a página de edição salva seu rascunho explicitamente", async () => {
    const note = createNote();
    useEditNoteCacheStore.getState().load(note);
    useEditNoteCacheStore.getState().update({ content: "Edição salva" });
    const saved = await new MutationObserver(
      client,
      noteMutations.updateDraft(),
    ).mutate();
    expect(saved).toMatchObject({ id: note.id, content: "Edição salva" });
    expect(useEditNoteCacheStore.getState().expiresAt).toBe(0);
  });

  test("a página de repost usa sua mutation e seu próprio rascunho", async () => {
    const original = createNote();
    useRepostNoteCacheStore.getState().update({ content: "Minha reflexão" });
    const note = await new MutationObserver(
      client,
      noteMutations.repostDraft(String(original.id)),
    ).mutate();
    expect(note).toMatchObject({
      noteType: "repost",
      content: "Minha reflexão",
    });
    expect(selectRepost(note)).toMatchObject({
      showComment: true,
      original: { id: original.id },
    });
    expect(testDb.select().from(noteReposts).all()).toMatchObject([
      { noteId: original.id, repostId: note.id },
    ]);
    expect(useRepostNoteCacheStore.getState().expiresAt).toBe(0);
  });

  test("revisitar preserva o relato único e os relacionamentos sem criar cópias no catálogo", async () => {
    const [behavior] = testDb
      .insert(behaviors)
      .values({
        userId: user.id,
        name: "Caminhar",
        icon: null,
      })
      .returning()
      .all();
    const original = NoteRepository.create({
      content: "Meu dia",
      behaviorReport: "Caminhei no parque.",
      noteBehaviors: [behavior.id],
    });
    const revisited = await new MutationObserver(
      client,
      noteMutations.revisit(),
    ).mutate(original);
    expect(selectRepost(revisited)).toMatchObject({
      showComment: false,
      original: { id: original.id },
    });
    expect(revisited).toMatchObject({
      noteType: "repost",
      behaviorReport: original.behaviorReport,
      noteBehaviors: [{ behavior }],
    });
    expect(testDb.select().from(noteReposts).all()).toMatchObject([
      { noteId: original.id, repostId: revisited.id },
    ]);
    expect(testDb.select().from(behaviors).all()).toHaveLength(1);
  });

  test("falha de gravação não limpa o rascunho", async () => {
    useNewNoteCacheStore
      .getState()
      .update({ content: "Preservar", noteEmotions: [9999] });
    await expect(
      new MutationObserver(client, noteMutations.createDraft()).mutate(),
    ).rejects.toThrow();
    expect(useNewNoteCacheStore.getState().note.content).toBe("Preservar");
    expect(NoteRepository.findAll({ limit: 20, offset: 0 })).toEqual([]);
  });

  test("rascunho expirado não é salvo nem misturado a uma nova nota", async () => {
    useNewNoteCacheStore.getState().update({ content: "Expirado" });
    useNewNoteCacheStore.setState({ expiresAt: Date.now() - 1 });
    await expect(
      new MutationObserver(client, noteMutations.createDraft()).mutate(),
    ).rejects.toThrow();
    expect(useNewNoteCacheStore.getState().note.content).toBe("");
    expect(NoteRepository.findAll({ limit: 20, offset: 0 })).toEqual([]);
  });

  test("rascunho de outra conta não é salvo na sessão atual", async () => {
    useNewNoteCacheStore.getState().update({ content: "Privado" });
    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    await expect(
      new MutationObserver(client, noteMutations.createDraft()).mutate(),
    ).rejects.toThrow();
    expect(NoteRepository.findAll({ limit: 20, offset: 0 })).toEqual([]);
  });

  test("mutation vinculada à sessão anterior não grava após logout", async () => {
    const options = noteMutations.create();
    useAuthStore.getState().logout();
    await expect(
      new MutationObserver(client, options).mutate({ content: "Não salvar" }),
    ).rejects.toThrow();
  });

  test("invalida somente as consultas da conta alterada", async () => {
    const own = createNote();
    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    const privateNote = NoteRepository.create({
      noteType: "note",
      content: "Privado",
    });
    const otherOptions = noteQueries.findOne(privateNote.id);
    await client.fetchQuery(otherOptions);
    useAuthStore.getState().setUser({ user, isAuthenticated: true });
    await new MutationObserver(client, noteMutations.update()).mutate({
      noteId: own.id,
      data: { content: "Editado" },
    });
    expect(client.getQueryState(otherOptions.queryKey)?.isInvalidated).toBe(
      false,
    );
    expect(client.getQueryData(otherOptions.queryKey)).toEqual(privateNote);
  });

  test("erros de validação apresentam apenas a primeira mensagem", async () => {
    spyOn(NoteRepository, "create").mockImplementationOnce(() => {
      throw new z.ZodError([
        { code: "custom", path: ["content"], message: "Primeiro erro" },
        { code: "custom", path: ["date"], message: "Segundo erro" },
      ]);
    });
    await expect(
      new MutationObserver(client, noteMutations.create()).mutate({
        content: "Texto",
      }),
    ).rejects.toThrow();
    expect(useToastStore.getState().currentToast?.message).toBe(
      "Primeiro erro",
    );
  });
});

describe("exclusão lógica com desfazer", () => {
  test("excluir e desfazer gravam no SQLite e atualizam feed, busca e detalhe", async () => {
    const first = createNote("Primeira");
    const target = createNote("Alvo da busca");
    const last = createNote("Terceira");
    const feed = new InfiniteQueryObserver(client, noteQueries.findAll());
    const search = new InfiniteQueryObserver(
      client,
      noteQueries.search("Alvo"),
    );
    const detail = new QueryObserver(client, noteQueries.findOne(target.id));
    subscriptions.push(
      feed.subscribe(() => {}),
      search.subscribe(() => {}),
      detail.subscribe(() => {}),
    );

    await new MutationObserver(client, noteMutations.delete()).mutate([
      target.id,
    ]);

    expect(
      testDb.select().from(notes).where(eq(notes.id, target.id)).get()
        ?.deletedAt,
    ).toBeInstanceOf(Date);
    expect(feed.getCurrentResult().data).toEqual([last, first]);
    expect(search.getCurrentResult().data).toEqual([]);
    expect(detail.getCurrentResult().data).toBeNull();

    const { promise, resolve, reject } = Promise.withResolvers<void>();
    subscriptions.push(
      client.getMutationCache().subscribe((event) => {
        if (event.type !== "updated") return;
        if (event.action.type === "success") resolve();
        if (event.action.type === "error") reject(event.action.error);
      }),
    );
    useToastStore.getState().currentToast!.onAction!();
    await promise;

    expect(
      testDb.select().from(notes).where(eq(notes.id, target.id)).get()
        ?.deletedAt,
    ).toBeNull();
    expect(feed.getCurrentResult().data).toEqual([last, target, first]);
    expect(search.getCurrentResult().data).toEqual([target]);
    expect(detail.getCurrentResult().data).toEqual(target);
  });

  test("a nota excluída sai do banco quando o prazo do desfazer vence", async () => {
    const expire: (() => void)[] = [];
    const realSetTimeout = globalThis.setTimeout;
    spyOn(globalThis, "setTimeout").mockImplementation(((
      callback: () => void,
      delay?: number,
    ) => {
      if (delay !== 4500) return realSetTimeout(callback, delay);
      expire.push(callback);
      return 0;
    }) as typeof setTimeout);
    const root = createNote("Apagar");
    NoteRepository.reply(root.id, { content: "Reflexão" });
    const undone = createNote("Desfeita");
    const kept = createNote("Preservar");
    const remove = new MutationObserver(client, noteMutations.delete());

    await remove.mutate([root.id]);
    await remove.mutate([undone.id]);
    NoteRepository.restore([undone.id]);
    useAuthStore.getState().logout();
    expire.forEach((callback) => callback());
    await Promise.resolve();

    expect(
      testDb
        .select()
        .from(notes)
        .all()
        .map(({ id }) => id),
    ).toEqual([undone.id, kept.id]);
  });

  test("falha no SQLite deixa a nota disponível e não oferece desfazer", async () => {
    const note = createNote();
    spyOn(NoteRepository, "delete").mockImplementationOnce(() => {
      throw new Error("Falha SQLite");
    });

    await expect(
      new MutationObserver(client, noteMutations.delete()).mutate([note.id]),
    ).rejects.toThrow("Falha SQLite");
    expect(NoteRepository.findOne(note.id)).toEqual(note);
    expect(useToastStore.getState().currentToast?.type).toBe("error");
  });

  test("uma ação de desfazer de outra conta não restaura a nota", async () => {
    const note = createNote();
    await new MutationObserver(client, noteMutations.delete()).mutate([note.id]);
    const { promise, resolve } = Promise.withResolvers<unknown>();
    subscriptions.push(
      client.getMutationCache().subscribe((event) => {
        if (event.type === "updated" && event.action.type === "error")
          resolve(event.action.error);
      }),
    );

    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    useToastStore.getState().currentToast!.onAction!();
    expect(await promise).toMatchObject({
      message: "A sessão não está mais disponível.",
    });
    useAuthStore.getState().setUser({ user, isAuthenticated: true });
    expect(NoteRepository.findOne(note.id)).toBeUndefined();
  });
});

describe("dados de apresentação das notas", () => {
  test("entrega comportamentos selecionados e um único relato, sem depender do ícone", async () => {
    const selected = testDb
      .insert(behaviors)
      .values([
        { userId: user.id, name: "Caminhar", icon: "walk" },
        { userId: user.id, name: "Respirar", icon: null },
      ])
      .returning()
      .all();
    const note = NoteRepository.create({
      content: "Meu dia",
      behaviorReport: "Saí para caminhar e respirei com calma.",
      noteBehaviors: selected.map((item) => item.id),
      noteImages: ["file:///foto.jpg"],
    });
    const result = await client.fetchQuery(noteQueries.findOne(note.id));
    expect(result?.noteBehaviors).toEqual(
      selected.map((behavior) => ({ behavior })),
    );
    expect(result?.behaviorReport).toBe(
      "Saí para caminhar e respirei com calma.",
    );
    expect(result?.noteImages).toMatchObject([
      { imageUrl: "file:///foto.jpg" },
    ]);
    expect(result).not.toHaveProperty("reports");
  });

  test("o detalhe usa o retorno da nota sem remontar seus relacionamentos em um contexto paralelo", async () => {
    const mood = testDb
      .insert(moods)
      .values({
        name: "Bem",
        label: "Bem",
        icon: "smile",
        color: "#15803D",
        border: "#BBF7D0",
      })
      .returning()
      .get();
    const note = NoteRepository.create({ content: "Meu dia", moodId: mood.id });
    const result = await client.fetchQuery(noteQueries.findOne(note.id));
    expect(result).toEqual(note);
    expect(result).toMatchObject({ mood, noteThoughts: [], noteEmotions: [] });
    expect(result).not.toHaveProperty("note");
    expect(result).not.toHaveProperty("context");
  });
});
