import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { z } from "zod";
import {
  behaviors,
  emotions,
  moods,
  noteBehaviors,
  noteEmotions,
  noteImages,
  noteReactions,
  noteReplies,
  noteReposts,
  notes,
  noteThoughts,
  reactions,
  thoughts,
} from "../../src/lib/db/schema";
import {
  noteInsertSchema,
  noteSelectSchema,
  noteUpdateSchema,
} from "../../src/lib/db/zod/schemas/note/index.schema";
import { ForbiddenException } from "../../src/lib/exceptions/forbidden/index.exception";
import { NotFoundException } from "../../src/lib/exceptions/not-found/index.exception";
import { ValidationException } from "../../src/lib/exceptions/validation/index.exception";
import { NoteRepository } from "../../src/repositories/note-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { resetDatabase, sqlite, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

let ownerId: number;
let otherId: number;
let relations: Required<
  Pick<
    NoteInsert,
    | "moodId"
    | "noteBehaviors"
    | "noteEmotions"
    | "noteImages"
    | "noteReactions"
    | "noteThoughts"
  >
>;

beforeEach(() => {
  resetDatabase();
  const { owner, other } = seedUsers();
  ownerId = owner.id;
  otherId = other.id;
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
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
  const behavior = testDb
    .insert(behaviors)
    .values({ name: "Caminhar", icon: "walk" })
    .returning()
    .get();
  const emotion = testDb
    .insert(emotions)
    .values({ name: "Alegria" })
    .returning()
    .get();
  const reaction = testDb
    .insert(reactions)
    .values({ name: "Sorrir" })
    .returning()
    .get();
  const thought = testDb
    .insert(thoughts)
    .values({ name: "Consegui" })
    .returning()
    .get();
  relations = {
    moodId: mood.id,
    noteBehaviors: [behavior.id],
    noteEmotions: [emotion.id],
    noteImages: ["file:///primeira.jpg", "file:///segunda.jpg"],
    noteReactions: [reaction.id],
    noteThoughts: [thought.id],
  };
});

afterEach(() => useAuthStore.getState().logout());

function createNote(data: Partial<NoteInsert> = {}) {
  return NoteRepository.create({
    content: "Registro local",
    noteType: "note",
    ...data,
  });
}

describe("NoteRepository com SQLite", () => {
  test("as migrações mantêm as chaves estrangeiras ativas", () => {
    expect(sqlite.query("PRAGMA foreign_keys").get()).toEqual({
      foreign_keys: 1,
    });
    expect(sqlite.query("PRAGMA foreign_key_check").all()).toEqual([]);
  });

  test("retorna os relacionamentos no formato do Drizzle, sem colunas de vínculo ou flags duplicadas", () => {
    const date = new Date(2026, 0, 10, 12);
    const created = createNote({ ...relations, date });
    expect(created).toMatchObject({
      userId: ownerId,
      content: "Registro local",
      noteType: "note",
      date,
      liked: false,
      fixed: false,
      mood: { id: relations.moodId, name: "Bem" },
      noteBehaviors: [{ behavior: { name: "Caminhar" } }],
      noteEmotions: [{ emotion: { name: "Alegria" } }],
      noteReactions: [{ reaction: { name: "Sorrir" } }],
      noteThoughts: [{ thought: { name: "Consegui" } }],
    });
    expect(created.noteImages.map((image) => image.imageUrl)).toEqual(
      relations.noteImages,
    );
    expect(created.noteImages[0]).not.toHaveProperty("noteId");
    expect(created.noteBehaviors[0]).not.toHaveProperty("noteId");
    for (const field of [
      "behaviors",
      "emotions",
      "images",
      "reactions",
      "thoughts",
      "isRepost",
      "isPureRepost",
      "reposts",
    ]) {
      expect(created).not.toHaveProperty(field);
    }
    expect(noteSelectSchema.parse(created)).toEqual(created);
    expect(NoteRepository.findOne(created.id)).toEqual(created);
    expect(NoteRepository.findAll()[0]).toEqual(created);
    expect(NoteRepository.search("local")[0]).toEqual(created);
  });

  test("uma nota sem tags retorna coleções vazias e humor nulo", () => {
    expect(createNote()).toMatchObject({
      noteBehaviors: [],
      noteEmotions: [],
      noteImages: [],
      noteReactions: [],
      noteThoughts: [],
      mood: null,
      thread: [],
      behaviorReport: "",
    });
  });

  test("mantém um único relato por nota, separado dos comportamentos selecionados", () => {
    const behaviorCount = testDb.select().from(behaviors).all().length;
    const created = createNote({
      ...relations,
      behaviorReport: "Saí para caminhar.",
    });
    const updated = NoteRepository.update(created.id, {
      behaviorReport: "Caminhei e depois descansei.",
    });

    expect(updated.behaviorReport).toBe("Caminhei e depois descansei.");
    expect(updated.noteBehaviors).toEqual(created.noteBehaviors);
    expect(updated).not.toHaveProperty("reports");
    expect(testDb.select().from(behaviors).all()).toHaveLength(behaviorCount);
    expect(testDb.select().from(noteBehaviors).all()).toHaveLength(1);
    expect(testDb.select().from(notes).all()).toMatchObject([
      { id: created.id, behaviorReport: "Caminhei e depois descansei." },
    ]);
    expect(
      NoteRepository.update(created.id, { behaviorReport: "" }),
    ).toMatchObject({
      behaviorReport: "",
      noteBehaviors: created.noteBehaviors,
    });
  });

  test("o relato de uma nota ou resposta não altera o texto das outras", () => {
    const original = createNote({ behaviorReport: "Relato da nota original." });
    const other = createNote({ behaviorReport: "Relato de outra nota." });
    const [{ reply }] = NoteRepository.reply(original.id, {
      content: "Continuação",
      behaviorReport: "Relato da resposta.",
    }).thread;

    NoteRepository.update(reply.id, {
      behaviorReport: "Relato da resposta editado.",
    });
    expect(NoteRepository.findOne(original.id)).toMatchObject({
      behaviorReport: "Relato da nota original.",
      thread: [
        {
          reply: {
            id: reply.id,
            behaviorReport: "Relato da resposta editado.",
          },
        },
      ],
    });
    expect(NoteRepository.findOne(other.id)?.behaviorReport).toBe(
      "Relato de outra nota.",
    );
  });

  test("os schemas aceitam um texto de relato, nunca uma coleção, e excluem IDs dos payloads", () => {
    expect(() =>
      noteInsertSchema.parse({
        content: "Nota",
        behaviorReport: ["Primeiro relato", "Segundo relato"],
      }),
    ).toThrow(z.ZodError);
    expect(() =>
      noteUpdateSchema.parse({ behaviorReport: ["Relato"] }),
    ).toThrow(z.ZodError);
    expect(
      noteUpdateSchema.parse({
        id: 42,
        userId: otherId,
        behaviorReport: "Um texto",
      }),
    ).toEqual({ behaviorReport: "Um texto" });
    expect(
      noteInsertSchema.parse({ userId: otherId, content: "Nota" }),
    ).toEqual({ content: "Nota" });
  });

  test("consulta somente as notas e reposts da sessão atual", () => {
    const visible = createNote();
    const [foreign] = testDb
      .insert(notes)
      .values({
        userId: otherId,
        content: "Privado",
        noteType: "note",
      })
      .returning()
      .all();
    const deleted = createNote();
    testDb
      .update(notes)
      .set({ deletedAt: new Date() })
      .where(eq(notes.id, deleted.id))
      .run();
    NoteRepository.reply(visible.id, { content: "Resposta" });
    const repost = NoteRepository.repost(visible.id, {
      content: "Revisitação",
    });

    expect(
      NoteRepository.findAll({ limit: 20, offset: 0 }).map((note) => note.id),
    ).toEqual([repost.id, visible.id]);
    expect(NoteRepository.findOne(foreign.id)).toBeUndefined();
    expect(NoteRepository.findOne(deleted.id)).toBeUndefined();
    expect(NoteRepository.findOne(9999)).toBeUndefined();
    expect(NoteRepository.search("Privado")).toEqual([]);
    expect(() =>
      NoteRepository.update(foreign.id, { content: "Não alterar" }),
    ).toThrow(NotFoundException);
    expect(() =>
      NoteRepository.reply(foreign.id, { content: "Não salvar" }),
    ).toThrow(NotFoundException);
  });

  test("ordena fixadas primeiro e pagina sem repetir nem pular registros", () => {
    const first = createNote();
    const fixed = createNote({ fixed: true });
    const latest = createNote();
    expect(
      NoteRepository.findAll({ limit: 2, offset: 0 }).map((note) => note.id),
    ).toEqual([fixed.id, latest.id]);
    expect(
      NoteRepository.findAll({ limit: 2, offset: 2 }).map((note) => note.id),
    ).toEqual([first.id]);
    expect(NoteRepository.findAll({ limit: 2, offset: 4 })).toEqual([]);
  });

  test("busca e intervalo de datas não incluem registros de outra conta", () => {
    const date = new Date(2026, 0, 10, 12);
    const match = createNote({ content: "Hoje fui caminhar", date });
    createNote({ content: "Outra atividade", date: new Date(2026, 0, 11, 12) });
    testDb
      .insert(notes)
      .values({
        userId: otherId,
        content: "caminhar privado",
        noteType: "note",
      })
      .run();
    expect(
      NoteRepository.search("  CAMINHAR  ").map((note) => note.id),
    ).toEqual([match.id]);
    expect(NoteRepository.search("inexistente")).toEqual([]);
    const dateRange = {
      start: new Date(2026, 0, 10),
      end: new Date(2026, 0, 10, 23, 59),
    };
    expect(NoteRepository.search("", dateRange).map((note) => note.id)).toEqual(
      [match.id],
    );
    expect(
      NoteRepository.search("caminhar", dateRange).map((note) => note.id),
    ).toEqual([match.id]);
    expect(NoteRepository.search("outra", dateRange)).toEqual([]);
    expect(NoteRepository.findAll()).toHaveLength(2);
  });

  test("atualiza conteúdo sem perder os relacionamentos omitidos", () => {
    const created = createNote(relations);
    const updated = NoteRepository.update(created.id, {
      content: "Editado",
      liked: true,
      fixed: true,
    });
    expect(updated).toMatchObject({
      content: "Editado",
      liked: true,
      fixed: true,
    });
    expect(updated.updatedAt).toBeInstanceOf(Date);
    expect(updated.noteImages).toEqual(created.noteImages);
    expect(updated.noteEmotions).toEqual(created.noteEmotions);
    expect(updated.noteBehaviors).toEqual(created.noteBehaviors);
    expect(updated.noteReactions).toEqual(created.noteReactions);
    expect(updated.noteThoughts).toEqual(created.noteThoughts);
  });

  test("substitui os relacionamentos informados e permite limpá-los", () => {
    const created = createNote(relations);
    const updated = NoteRepository.update(created.id, {
      moodId: null,
      noteBehaviors: [],
      noteEmotions: [],
      noteReactions: [],
      noteThoughts: [],
      noteImages: ["file:///nova.jpg"],
    });
    expect(updated).toMatchObject({
      moodId: null,
      mood: null,
      noteBehaviors: [],
      noteEmotions: [],
      noteReactions: [],
      noteThoughts: [],
    });
    expect(updated.noteImages.map((image) => image.imageUrl)).toEqual([
      "file:///nova.jpg",
    ]);
    expect(
      NoteRepository.update(created.id, { noteImages: [] }).noteImages,
    ).toEqual([]);
  });

  test.each([
    ["noteBehaviors", { noteBehaviors: [9999] }],
    ["noteEmotions", { noteEmotions: [9999] }],
    ["noteReactions", { noteReactions: [9999] }],
    ["noteThoughts", { noteThoughts: [9999] }],
  ] satisfies [string, Partial<NoteInsert>][])(
    "uma relação inválida em %s reverte a criação inteira",
    (_, data) => {
      expect(() => createNote({ ...relations, ...data })).toThrow();
      expect(testDb.select().from(notes).all()).toEqual([]);
      for (const table of [
        noteImages,
        noteBehaviors,
        noteEmotions,
        noteReactions,
        noteThoughts,
      ]) {
        expect(testDb.select().from(table).all()).toEqual([]);
      }
    },
  );

  test("uma tag duplicada reverte a transação", () => {
    const [emotionId] = relations.noteEmotions;
    expect(() =>
      createNote({ noteEmotions: [emotionId, emotionId] }),
    ).toThrow();
    expect(testDb.select().from(notes).all()).toEqual([]);
  });

  test("uma atualização inválida restaura conteúdo e relacionamentos", () => {
    const created = createNote(relations);
    expect(() =>
      NoteRepository.update(created.id, {
        content: "Não deve persistir",
        noteImages: ["file:///nao-salvar.jpg"],
        noteEmotions: [9999],
      }),
    ).toThrow();
    expect(NoteRepository.findOne(created.id)).toEqual(created);
  });

  test("propaga validação e distingue atualização de nota inexistente", () => {
    expect(() => createNote({ content: 42 as unknown as string })).toThrow(
      z.ZodError,
    );
    expect(() => NoteRepository.update(9999, { content: "Editado" })).toThrow(
      NotFoundException,
    );
  });

  test("repost vincula a original ao repost sem duplicá-lo no retorno da nota", () => {
    const original = createNote({ content: "Original revisitada" });
    const created = NoteRepository.repost(original.id, {
      content: "Minha reflexão",
    });

    expect(created).toMatchObject({
      noteType: "repost",
      content: "Minha reflexão",
    });
    expect(testDb.select().from(noteReposts).all()).toMatchObject([
      { noteId: original.id, repostId: created.id },
    ]);
    expect(
      testDb.query.notes
        .findFirst({
          where: eq(notes.id, original.id),
          with: { reposts: true },
        })
        .sync(),
    ).toMatchObject({
      reposts: [{ noteId: original.id, repostId: created.id }],
    });
    expect(created).not.toHaveProperty("reposts");
    expect(noteSelectSchema.parse(created)).toEqual(created);
    expect(() =>
      NoteRepository.repost(9999, { content: "Sem original" }),
    ).toThrow(NotFoundException);
  });

  test("repost aparece no feed, na busca e no perfil", () => {
    const original = createNote({ content: "Original revisitada" });
    const created = NoteRepository.repost(original.id, {
      content: "Minha reflexão",
    });

    expect(NoteRepository.findAll().map((note) => note.id)).toEqual([
      created.id,
      original.id,
    ]);
    expect(NoteRepository.search("reflexão").map((note) => note.id)).toEqual([
      created.id,
    ]);
    expect(NoteRepository.profileData().notes.map((note) => note.id)).toEqual([
      created.id,
      original.id,
    ]);
    for (const repost of [
      NoteRepository.findAll()[0],
      NoteRepository.search("reflexão")[0],
      NoteRepository.profileData().notes[0],
      NoteRepository.findOne(created.id),
    ]) {
      expect(repost?.repostSource).toMatchObject([
        { note: { id: original.id, content: original.content } },
      ]);
    }
    NoteRepository.delete([original.id]);
    expect(NoteRepository.findOne(created.id)).toMatchObject({
      content: "Minha reflexão",
      repostSource: [],
    });
  });

  test("reply retorna a nota atualizada, com respostas diretas e sem cópias paralelas", () => {
    const root = createNote();
    const updated = NoteRepository.reply(root.id, {
      content: "Continuação",
      ...relations,
    });
    expect(updated.id).toBe(root.id);
    expect(updated.thread).toMatchObject([
      {
        reply: {
          content: "Continuação",
          noteType: "reply",
          noteEmotions: [{ emotion: { name: "Alegria" } }],
          noteImages: [
            { imageUrl: "file:///primeira.jpg" },
            { imageUrl: "file:///segunda.jpg" },
          ],
        },
      },
    ]);
    expect(updated.thread[0].reply).not.toHaveProperty("thread");
    expect(updated.thread[0]).not.toHaveProperty("noteId");
    expect(updated).not.toHaveProperty("note");
    expect(() =>
      NoteRepository.reply(updated.thread[0].reply.id, { content: "Solta" }),
    ).toThrow(ValidationException);
    expect(() =>
      NoteRepository.create({ content: "Solta", noteType: "reply" }),
    ).toThrow(ValidationException);
    expect(() =>
      NoteRepository.create({ content: "Solta", noteType: "repost" }),
    ).toThrow(ValidationException);
    expect(NoteRepository.findAll()).toHaveLength(1);
    expect(NoteRepository.findOne(root.id)).toEqual(updated);
    expect(noteSelectSchema.parse(updated)).toEqual(updated);
  });

  test("uma resposta inválida não deixa conteúdo nem vínculos órfãos", () => {
    const root = createNote();
    expect(() =>
      NoteRepository.reply(root.id, {
        content: "Não salvar",
        noteImages: ["file:///nao-salvar.jpg"],
        noteEmotions: [9999],
      }),
    ).toThrow();
    expect(NoteRepository.findOne(root.id)).toEqual(root);
    expect(testDb.select().from(notes).all()).toHaveLength(1);
    expect(testDb.select().from(noteReplies).all()).toEqual([]);
    expect(testDb.select().from(noteImages).all()).toEqual([]);
  });

  test("exclusão marca só a nota da conta e restauração mantém seus recursos", () => {
    const root = createNote({ ...relations, noteType: "note" });
    const thread = NoteRepository.reply(root.id, {
      content: "Resposta",
      ...relations,
    });
    const [foreign] = testDb
      .insert(notes)
      .values({
        userId: otherId,
        noteType: "note",
        content: "Preservar",
        deletedAt: new Date(),
      })
      .returning()
      .all();
    expect(NoteRepository.delete([foreign.id])).toEqual([]);
    expect(NoteRepository.restore([foreign.id])).toEqual([]);
    expect(NoteRepository.delete([root.id])).toMatchObject([
      { id: root.id, deletedAt: expect.any(Date) },
    ]);
    expect(NoteRepository.findOne(root.id)).toBeUndefined();
    expect(NoteRepository.delete([root.id])).toEqual([]);
    expect(NoteRepository.restore([root.id])).toMatchObject([
      { id: root.id, deletedAt: null },
    ]);
    expect(NoteRepository.findOne(root.id)).toEqual(thread);
    expect(NoteRepository.restore([root.id])).toEqual([]);
    expect(testDb.select().from(notes).all()).toHaveLength(3);
    expect(sqlite.query("PRAGMA foreign_key_check").all()).toEqual([]);
  });

  test("os métodos usam getSession e não operam sem login", () => {
    useAuthStore.getState().logout();
    expect(() => NoteRepository.findAll()).toThrow(ForbiddenException);
    expect(() => createNote()).toThrow(ForbiddenException);
    expect(() => NoteRepository.findOne(1)).toThrow(ForbiddenException);
  });
});
