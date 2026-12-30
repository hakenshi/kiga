import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import {
  InfiniteQueryObserver,
  MutationObserver,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import {
  behaviors,
  emotions,
  moods,
  noteImages,
  noteReplies,
  notes,
  reactions,
  thoughts,
} from "../../src/lib/db/schema";
import { ValidationException } from "../../src/lib/exceptions/validation/index.exception";
import { NoteRepository } from "../../src/repositories/note-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { createQueryClient } from "../../src/lib/query-client";
import { noteMutations } from "../../src/queries/notes/mutations";
import { noteQueries } from "../../src/queries/notes/queries";
import { useReplyNoteCacheStore } from "../../src/stores/reply-note-cache-store";
import { useToastStore } from "../../src/stores/toast-store";
import { resetDatabase, sqlite, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

let ownerId: number;
let otherId: number;
let client: QueryClient;
const subscriptions: (() => void)[] = [];

beforeEach(() => {
  resetDatabase();
  const { owner, other } = seedUsers();
  ownerId = owner.id;
  otherId = other.id;
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
  client = createQueryClient();
  useReplyNoteCacheStore.getState().clear();
});

afterEach(() => {
  useToastStore.getState().dismiss();
  subscriptions.splice(0).forEach((unsubscribe) => unsubscribe());
  client.clear();
  useReplyNoteCacheStore.getState().clear();
  useAuthStore.getState().logout();
});

function createRoot(content = "Nota original") {
  return NoteRepository.create({ noteType: "note", content });
}

async function saveReply(noteId: string) {
  return new MutationObserver(
    client,
    noteMutations.replyDraft(noteId),
  ).mutate();
}

async function observeNote(noteId: number) {
  const observer = new QueryObserver(client, noteQueries.findOne(noteId));
  subscriptions.push(observer.subscribe(() => {}));
  await observer.refetch();
  return observer;
}

async function observeFeed() {
  const observer = new InfiniteQueryObserver(client, noteQueries.findAll());
  subscriptions.push(observer.subscribe(() => {}));
  await observer.refetch();
  return observer;
}

describe("vínculos e estado da thread", () => {
  test("a resposta pertence à nota respondida, nunca a si própria ou a outra thread", async () => {
    const root = createRoot();
    const unrelated = createRoot("Outra thread");
    const data: NoteInsert = {
      content: "Minha resposta",
      noteImages: ["file:///resposta.jpg"],
    };
    const [{ reply }] = NoteRepository.reply(root.id, data).thread;
    const [link] = testDb.select().from(noteReplies).all();

    expect(link).toMatchObject({ noteId: root.id, replyId: reply.id });
    expect(link.id).not.toBe(reply.id);

    expect((await NoteRepository.findOne(root.id))?.thread).toMatchObject([
      {
        reply: {
          id: reply.id,
          content: "Minha resposta",
          noteImages: [{ imageUrl: "file:///resposta.jpg" }],
        },
      },
    ]);
    expect((await NoteRepository.findOne(unrelated.id))?.thread).toEqual([]);
    expect((await NoteRepository.findOne(reply.id))?.thread).toEqual([]);
  });

  test("thread usa noteId para o vínculo e replyId para filtrar respostas apagadas ou de outra conta", () => {
    const root = createRoot();
    const unrelated = createRoot("Outra thread");
    const [visible] = NoteRepository.reply(root.id, {
      content: "Visível",
    }).thread;
    const [, { reply: deleted }] = NoteRepository.reply(root.id, {
      content: "Apagada",
    }).thread;
    const foreign = testDb
      .insert(notes)
      .values({
        userId: otherId,
        noteType: "reply",
        content: "Privada",
      })
      .returning()
      .get();
    testDb
      .insert(noteReplies)
      .values({ noteId: root.id, replyId: foreign.id })
      .run();
    testDb
      .update(notes)
      .set({ deletedAt: new Date() })
      .where(eq(notes.id, deleted.id))
      .run();
    NoteRepository.reply(unrelated.id, { content: "Outra resposta" });

    expect(NoteRepository.findOne(root.id)?.thread).toEqual([visible]);
    expect(
      NoteRepository.findAll().find(({ id }) => id === root.id)?.thread,
    ).toEqual([visible]);
  });

  test("salvar pelo composer atualiza a thread aberta e o feed sem adicionar uma resposta solta", async () => {
    const root = createRoot();
    const feed = await observeFeed();
    const detail = await observeNote(root.id);
    useReplyNoteCacheStore
      .getState()
      .update({ content: "Continuação", noteImages: ["file:///nova.jpg"] });

    await saveReply(String(root.id));

    expect(feed.getCurrentResult().data?.map((note) => note.id)).toEqual([
      root.id,
    ]);
    expect(detail.getCurrentResult().data?.thread).toMatchObject([
      {
        reply: {
          content: "Continuação",
          noteImages: [{ imageUrl: "file:///nova.jpg" }],
        },
      },
    ]);
    expect(detail.getCurrentResult().data).toEqual(
      feed.getCurrentResult().data?.[0],
    );
    expect(useReplyNoteCacheStore.getState().note.content).toBe("");
    expect(useReplyNoteCacheStore.getState().expiresAt).toBe(0);

    // Reabrir o aplicativo deve produzir o mesmo resultado que a atualização em memória.
    await feed.refetch();
    expect(await NoteRepository.findOne(root.id)).toEqual(
      feed.getCurrentResult().data?.[0],
    );
  });

  test("busca ativa e nota aberta são atualizadas após responder", async () => {
    const root = createRoot();
    const search = new InfiniteQueryObserver(
      client,
      noteQueries.search("original"),
    );
    subscriptions.push(search.subscribe(() => {}));
    await search.refetch();
    const detail = await observeNote(root.id);
    useReplyNoteCacheStore
      .getState()
      .update({ content: "Resposta encontrada na thread" });

    await saveReply(String(root.id));
    expect(search.getCurrentResult().data?.[0].thread).toMatchObject([
      {
        reply: { content: "Resposta encontrada na thread" },
      },
    ]);
    expect(detail.getCurrentResult().data).toEqual(
      search.getCurrentResult().data?.[0],
    );
  });

  test("falha ao responder não apaga o rascunho nem altera outra thread aberta", async () => {
    const unrelated = createRoot("Preservar");
    const detail = await observeNote(unrelated.id);
    useReplyNoteCacheStore
      .getState()
      .update({ content: "Não perder este texto" });

    await expect(saveReply("9999")).rejects.toThrow();
    expect(useReplyNoteCacheStore.getState().note.content).toBe(
      "Não perder este texto",
    );
    expect(detail.getCurrentResult().data).toEqual(unrelated);
    expect(useToastStore.getState().currentToast?.type).toBe("error");
  });

  test("não permite vincular uma resposta à nota de outra conta", async () => {
    const privateNote = testDb
      .insert(notes)
      .values({
        userId: otherId,
        content: "Privado",
        noteType: "note",
      })
      .returning()
      .get();
    useReplyNoteCacheStore.getState().update({ content: "Não deve salvar" });
    await expect(saveReply(String(privateNote.id))).rejects.toThrow();
    expect(await NoteRepository.findOne(privateNote.id)).toBeUndefined();
  });

  test("uma nota recebe várias mensagens em ordem, sem árvore ou parentNoteId", async () => {
    const root = createRoot();
    const [{ reply: first }] = NoteRepository.reply(root.id, {
      content: "Primeira mensagem",
    }).thread;
    const second = NoteRepository.reply(root.id, {
      content: "Segunda mensagem",
    });

    expect(second.thread.map(({ reply }) => reply.content)).toEqual([
      "Primeira mensagem",
      "Segunda mensagem",
    ]);
    expect(second.thread.every((item) => !("noteId" in item))).toBe(true);
    expect(second.thread.every(({ reply }) => !("thread" in reply))).toBe(true);
    const columns = sqlite
      .query<{ name: string }, []>("PRAGMA table_info(note_replies)")
      .all();
    expect(columns.map((column) => column.name)).toEqual([
      "id",
      "noteId",
      "replyId",
    ]);
    expect(() =>
      NoteRepository.reply(first.id, {
        content: "Não pode responder à resposta",
      }),
    ).toThrow(ValidationException);
    expect(testDb.select().from(noteReplies).all()).toHaveLength(2);
    expect(
      NoteRepository.findAll({ limit: 20, offset: 0 }).map((note) => note.id),
    ).toEqual([root.id]);
    expect(NoteRepository.search("mensagem")).toEqual([]);
  });

  test("a migração preserva vínculos existentes e passa a gerar o ID do vínculo separadamente", async () => {
    const migration = await Bun.file(
      `${import.meta.dir}/../../drizzle/0030_separate_reply_link_id.sql`,
    ).text();
    const database = new Database(":memory:");
    try {
      database.exec(`
        PRAGMA foreign_keys = ON;
        CREATE TABLE notes (id INTEGER PRIMARY KEY);
        CREATE TABLE note_replies (
          id INTEGER PRIMARY KEY REFERENCES notes(id) ON DELETE CASCADE,
          noteId INTEGER NOT NULL REFERENCES notes(id) ON DELETE CASCADE
        );
        INSERT INTO notes VALUES (10), (20), (40);
        INSERT INTO note_replies VALUES (20, 10);
      `);

      database.transaction(() => database.exec(migration))();
      expect(database.query("SELECT * FROM note_replies").all()).toEqual([
        { id: 20, noteId: 10, replyId: 20 },
      ]);
      database.exec(
        "INSERT INTO note_replies (noteId, replyId) VALUES (10, 40)",
      );
      expect(
        database.query("SELECT * FROM note_replies WHERE replyId = 40").get(),
      ).toEqual({ id: 21, noteId: 10, replyId: 40 });
      expect(() =>
        database.exec(
          "INSERT INTO note_replies (noteId, replyId) VALUES (10, 40)",
        ),
      ).toThrow();
      expect(database.query("PRAGMA foreign_key_check").all()).toEqual([]);
    } finally {
      database.close();
    }
  });

  test("cada resposta mantém humor, emoções, pensamentos, reações, comportamentos e imagens próprios", async () => {
    const mood = testDb
      .insert(moods)
      .values({
        name: "Bem",
        label: "Bem",
        icon: "smile",
        color: "#000",
        border: "#fff",
      })
      .returning()
      .get();
    const emotion = testDb
      .insert(emotions)
      .values({ name: "Alívio", userId: ownerId })
      .returning()
      .get();
    const thought = testDb
      .insert(thoughts)
      .values({ name: "Entendi melhor", userId: ownerId })
      .returning()
      .get();
    const reaction = testDb
      .insert(reactions)
      .values({ name: "Respirei", userId: ownerId })
      .returning()
      .get();
    const behavior = testDb
      .insert(behaviors)
      .values({ name: "Caminhei", icon: "walk", userId: ownerId })
      .returning()
      .get();
    const root = createRoot();
    const feed = await observeFeed();
    const detail = await observeNote(root.id);
    useReplyNoteCacheStore.getState().update({
      content: "Com recursos",
      moodId: mood.id,
      noteEmotions: [emotion.id],
      noteThoughts: [thought.id],
      noteReactions: [reaction.id],
      noteBehaviors: [behavior.id],
      noteImages: ["file:///primeira.jpg", "file:///segunda.jpg"],
    });
    await saveReply(String(root.id));
    const saved = detail.getCurrentResult().data;
    if (!saved) throw new Error("A nota respondida deveria continuar aberta");
    const [{ reply: first }] = saved.thread;
    expect(feed.getCurrentResult().data?.[0]).toEqual(saved);
    expect(first).toMatchObject({
      moodId: mood.id,
      noteEmotions: [{ emotion: { id: emotion.id } }],
      noteThoughts: [{ thought: { id: thought.id } }],
      noteReactions: [{ reaction: { id: reaction.id } }],
      noteBehaviors: [{ behavior: { id: behavior.id } }],
    });
    NoteRepository.reply(root.id, { content: "Só texto" });

    const persisted = await NoteRepository.findOne(root.id);
    expect(persisted).toMatchObject({
      content: "Nota original",
      mood: null,
      noteImages: [],
      noteEmotions: [],
      noteThoughts: [],
      noteReactions: [],
      noteBehaviors: [],
      thread: [
        {
          reply: {
            id: first.id,
            mood: { id: mood.id, name: "Bem" },
            noteEmotions: [{ emotion: { id: emotion.id } }],
            noteThoughts: [{ thought: { id: thought.id } }],
            noteReactions: [{ reaction: { id: reaction.id } }],
            noteBehaviors: [{ behavior: { id: behavior.id } }],
            noteImages: [
              { imageUrl: "file:///primeira.jpg" },
              { imageUrl: "file:///segunda.jpg" },
            ],
          },
        },
        {
          reply: {
            content: "Só texto",
            mood: null,
            noteImages: [],
            noteEmotions: [],
            noteThoughts: [],
          },
        },
      ],
    });
    expect(persisted).toEqual(NoteRepository.search("original")[0]);
    expect(persisted).toEqual(
      NoteRepository.findAll({ limit: 20, offset: 0 })[0],
    );
  });

  test("uma relação inválida reverte a resposta inteira e preserva o rascunho", async () => {
    const root = createRoot();
    const detail = await observeNote(root.id);
    useReplyNoteCacheStore.getState().update({
      content: "Não perder",
      noteImages: ["file:///preservar.jpg"],
      noteEmotions: [9999],
    });
    await expect(saveReply(String(root.id))).rejects.toThrow();
    expect(testDb.select().from(notes).all()).toHaveLength(1);
    expect(testDb.select().from(noteReplies).all()).toEqual([]);
    expect(testDb.select().from(noteImages).all()).toEqual([]);
    expect(detail.getCurrentResult().data).toEqual(root);
    expect(useReplyNoteCacheStore.getState().note).toMatchObject({
      content: "Não perder",
      noteImages: ["file:///preservar.jpg"],
      noteEmotions: [9999],
    });
  });

  test("salvar mensagens sucessivas mantém a conversa inteira sincronizada no estado", async () => {
    const root = createRoot();
    const feed = await observeFeed();
    const detail = await observeNote(root.id);
    for (const content of ["Primeira", "Segunda", "Terceira"]) {
      useReplyNoteCacheStore.getState().update({ content });
      await saveReply(String(root.id));
    }
    expect(
      detail.getCurrentResult().data?.thread.map(({ reply }) => reply.content),
    ).toEqual(["Primeira", "Segunda", "Terceira"]);
    expect(detail.getCurrentResult().data).toEqual(
      feed.getCurrentResult().data?.[0],
    );
    expect(feed.getCurrentResult().data).toHaveLength(1);
  });

  test.each(["", "inválido", "0", "-1", "1.5"])(
    "não salva resposta com ID inválido %j",
    async (noteId) => {
      useReplyNoteCacheStore.getState().update({ content: "Preservar" });
      await expect(saveReply(noteId)).rejects.toThrow();
      expect(useReplyNoteCacheStore.getState().note.content).toBe("Preservar");
      expect(testDb.select().from(notes).all()).toEqual([]);
    },
  );

  test("não salva resposta sem sessão", async () => {
    const root = createRoot();
    useReplyNoteCacheStore.getState().update({ content: "Preservar" });
    useAuthStore.getState().logout();
    await expect(saveReply(String(root.id))).rejects.toThrow();
    expect(testDb.select().from(noteReplies).all()).toEqual([]);
  });

  test("responder a outra nota não substitui a nota aberta", async () => {
    const root = createRoot();
    const opened = createRoot("Manter aberta");
    const detail = await observeNote(opened.id);
    useReplyNoteCacheStore.getState().update({ content: "Resposta" });
    await saveReply(String(root.id));
    expect(detail.getCurrentResult().data).toEqual(opened);
  });

  test("editar os recursos de uma resposta não altera a nota original nem as outras mensagens", async () => {
    const root = createRoot();
    const [{ reply: first }] = NoteRepository.reply(root.id, {
      content: "Primeira",
      noteImages: ["file:///antiga.jpg"],
    }).thread;
    const [, { reply: second }] = NoteRepository.reply(root.id, {
      content: "Segunda",
    }).thread;
    NoteRepository.update(first.id, {
      content: "Editada",
      noteImages: ["file:///nova.jpg"],
    });

    const persisted = await NoteRepository.findOne(root.id);
    expect(persisted).toMatchObject({
      content: "Nota original",
      noteImages: [],
      thread: [
        {
          reply: {
            id: first.id,
            content: "Editada",
            noteImages: [{ imageUrl: "file:///nova.jpg" }],
          },
        },
        { reply: { id: second.id, content: "Segunda", noteImages: [] } },
      ],
    });
  });

  test("excluir uma mensagem oculta só essa resposta e preserva sua imagem", () => {
    const root = createRoot();
    const [{ reply: first }] = NoteRepository.reply(root.id, {
      content: "Apagar",
      noteImages: ["file:///apagar.jpg"],
    }).thread;
    const [, { reply: second }] = NoteRepository.reply(root.id, {
      content: "Preservar",
    }).thread;
    NoteRepository.delete([first.id]);
    expect(
      NoteRepository.findOne(root.id)?.thread.map(({ reply }) => reply.id),
    ).toEqual([second.id]);
    expect(NoteRepository.findOne(first.id)).toBeUndefined();
    expect(testDb.select().from(noteImages).all()).toMatchObject([
      { noteId: first.id },
    ]);
    NoteRepository.restore([first.id]);
    expect(
      NoteRepository.findOne(root.id)?.thread.map(({ reply }) => reply.id),
    ).toEqual([first.id, second.id]);
  });

  test("desfazer na nota original não restaura respostas excluídas separadamente", () => {
    const root = createRoot();
    const unrelated = createRoot("Preservar");
    const [{ reply: first }] = NoteRepository.reply(root.id, {
      content: "Primeira",
      noteImages: ["file:///foto.jpg"],
    }).thread;
    const [, { reply: second }] = NoteRepository.reply(root.id, {
      content: "Segunda",
    }).thread;
    NoteRepository.delete([second.id]);
    NoteRepository.delete([root.id]);

    expect(NoteRepository.findAll()).toEqual([unrelated]);
    expect(NoteRepository.findOne(first.id)).toBeUndefined();
    expect(testDb.select().from(noteReplies).all()).toHaveLength(2);
    expect(testDb.select().from(noteImages).all()).toMatchObject([
      { noteId: first.id },
    ]);
    NoteRepository.restore([root.id]);
    expect(
      NoteRepository.findOne(root.id)?.thread.map(({ reply }) => reply.id),
    ).toEqual([first.id]);
    expect(NoteRepository.findOne(second.id)).toBeUndefined();
  });

  test("purgeDeleted apaga só as notas excluídas, com respostas e imagens", () => {
    const root = createRoot();
    const other = createRoot("Preservar");
    NoteRepository.reply(root.id, {
      content: "Vai junto",
      noteImages: ["file:///foto.jpg"],
    });
    const [{ reply: removed }, { reply: kept }] = (() => {
      NoteRepository.reply(other.id, { content: "Excluída" });
      return NoteRepository.reply(other.id, { content: "Fica" }).thread;
    })();
    NoteRepository.delete([root.id]);
    NoteRepository.delete([removed.id]);

    expect(NoteRepository.purgeDeleted()).toHaveLength(3);
    expect(testDb.select().from(notes).all()).toMatchObject([
      { id: other.id },
      { id: kept.id },
    ]);
    expect(testDb.select().from(noteImages).all()).toEqual([]);
    expect(testDb.select().from(noteReplies).all()).toHaveLength(1);
  });

  test("não permite resposta solta pelo caminho de criação de notas", () => {
    expect(() =>
      NoteRepository.create({ noteType: "reply", content: "Solta" }),
    ).toThrow(ValidationException);
    expect(testDb.select().from(notes).all()).toEqual([]);
  });

  test("uma nota apagada não recebe novas respostas", async () => {
    const root = createRoot();
    testDb
      .update(notes)
      .set({ deletedAt: new Date() })
      .where(eq(notes.id, root.id))
      .run();
    useReplyNoteCacheStore.getState().update({ content: "Preservar" });
    await expect(saveReply(String(root.id))).rejects.toThrow();
    expect(testDb.select().from(noteReplies).all()).toEqual([]);
  });
});
