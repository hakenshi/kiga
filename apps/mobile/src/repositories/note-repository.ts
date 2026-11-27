import db from "@/lib/db";
import {
  noteBehaviors, noteEmotions, noteImages, noteReactions, noteReplies,
  noteReposts, notes, noteThoughts, profileImages, users,
} from "@/lib/db/schema";
import { noteBehaviorInsertSchema } from "@/lib/db/zod/schemas/note/behavior.schema";
import { noteEmotionsInsertSchema } from "@/lib/db/zod/schemas/note/emotion.schema";
import { noteImagesInsertSchema } from "@/lib/db/zod/schemas/note/image.schema";
import { noteInsertSchema, noteRecordInsertSchema, noteUpdateSchema } from "@/lib/db/zod/schemas/note/index.schema";
import { noteReactionsInsertSchema } from "@/lib/db/zod/schemas/note/reaction.schema";
import { noteRepliesInsertSchema } from "@/lib/db/zod/schemas/note/reply.schema";
import { noteRepostInsertSchema } from "@/lib/db/zod/schemas/note/repost.schema";
import { noteThoughtsInsertSchema } from "@/lib/db/zod/schemas/note/thought.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import { and, asc, desc, eq, exists, gte, isNotNull, isNull, like, lte, notExists, sql } from "drizzle-orm";
import { unionAll } from "drizzle-orm/sqlite-core";
import { BaseRepository } from "./base-repository";
import { AuthRepository } from "./auth-repository";

export class NoteRepository extends BaseRepository {
  private static readonly noteRelations = {
    noteBehaviors: { columns: {}, with: { behavior: true } },
    noteEmotions: { columns: {}, with: { emotion: true } },
    noteImages: { columns: { id: true, imageUrl: true } },
    noteReactions: { columns: {}, with: { reaction: true } },
    noteThoughts: { columns: {}, with: { thought: true } },
    mood: true,
  } as const;

  private static readonly withThread = {
    ...NoteRepository.noteRelations,
    thread: {
      columns: {},
      extras: {},
      where: ({ replyId }: Pick<typeof noteReplies, "replyId">) => exists(
        db.select({ id: notes.id }).from(notes).where(and(
          eq(notes.id, replyId),
          eq(notes.userId, AuthRepository.getSession().id),
          isNull(notes.deletedAt),
        )),
      ),
      orderBy: [asc(noteReplies.id)],
      with: { reply: { with: NoteRepository.noteRelations } },
    },
  };

  public static findAll({ limit, offset = 0 }: { limit?: number; offset?: number } = {}) {
    const user = AuthRepository.getSession();
    return db.query.notes.findMany({
      where: and(eq(notes.userId, user.id), isNull(notes.deletedAt), eq(notes.noteType, "note")),
      orderBy: [desc(notes.fixed), desc(notes.id)],
      limit,
      offset,
      with: this.withThread,
    }).sync();
  }

  public static findNoteDates(): Date[] {
    const user = AuthRepository.getSession();

    return db.select({ date: notes.date }).from(notes).where(and(
      eq(notes.userId, user.id),
      isNull(notes.deletedAt),
      eq(notes.noteType, "note"),
    )).all().map(({ date }) => date);
  }

  public static findOne(noteId: number): Note | undefined {
    const user = AuthRepository.getSession();
    const deletedParent = db.select({ id: noteReplies.id }).from(noteReplies)
      .innerJoin(notes, eq(noteReplies.noteId, notes.id))
      .where(and(eq(noteReplies.replyId, noteId), isNotNull(notes.deletedAt)));

    return db.query.notes.findFirst({
      where: and(eq(notes.id, noteId), eq(notes.userId, user.id), isNull(notes.deletedAt), notExists(deletedParent)),
      with: this.withThread,
    }).sync();
  }

  public static search(
    query: string,
    dateRange?: NoteDateRange,
    { limit, offset = 0 }: { limit?: number; offset?: number } = {},
  ): Note[] {
    const user = AuthRepository.getSession();
    const text = query.trim();
    if (!text && !dateRange) return [];

    return db.query.notes.findMany({
      where: and(
        eq(notes.userId, user.id),
        isNull(notes.deletedAt),
        eq(notes.noteType, "note"),
        text ? like(notes.content, `%${text}%`) : undefined,
        dateRange ? gte(notes.date, dateRange.start) : undefined,
        dateRange ? lte(notes.date, dateRange.end) : undefined,
      ),
      orderBy: [desc(notes.fixed), desc(notes.id)],
      limit,
      offset,
      with: this.withThread,
    }).sync();
  }

  public static create(data: NoteInsert): Note {
    const user = AuthRepository.getSession();
    if (data.noteType === "reply") {
      throw new ValidationException("Use a nota original para adicionar uma resposta.");
    }
    const {
      noteBehaviors: behaviorIds = [], noteEmotions: emotionIds = [],
      noteImages: images = [], noteReactions: reactionIds = [],
      noteThoughts: thoughtIds = [], ...values
    } = noteInsertSchema.parse(data);

    return db.transaction((tx) => {
      const [created] = this.insert(
        tx, { ...values, userId: user.id, noteType: values.noteType ?? "note" }, noteRecordInsertSchema, notes
      );
      if (!created) throw new DatabaseException("Falha ao criar nova nota.");

      for (const behaviorId of behaviorIds) this.insert(tx, { noteId: created.id, behaviorId }, noteBehaviorInsertSchema, noteBehaviors);
      for (const emotionId of emotionIds) this.insert(tx, { noteId: created.id, emotionId }, noteEmotionsInsertSchema, noteEmotions);
      for (const imageUrl of images) this.insert(tx, { noteId: created.id, imageUrl }, noteImagesInsertSchema, noteImages);
      for (const reactionId of reactionIds) this.insert(tx, { noteId: created.id, reactionId }, noteReactionsInsertSchema, noteReactions);
      for (const thoughtsId of thoughtIds) this.insert(tx, { noteId: created.id, thoughtsId }, noteThoughtsInsertSchema, noteThoughts);

      if (created.noteType === "repost") this.insert(tx, { noteId: created.id }, noteRepostInsertSchema, noteReposts);
      const note = this.findOne(created.id);
      if (!note) throw new DatabaseException("Falha ao consultar a nota criada.");
      return note;
    });
  }

  public static reply(noteId: number, data: NoteInsert): Note {
    const user = AuthRepository.getSession();
    const {
      noteBehaviors: behaviorIds = [], noteEmotions: emotionIds = [],
      noteImages: images = [], noteReactions: reactionIds = [],
      noteThoughts: thoughtIds = [], ...values
    } = noteInsertSchema.parse({ ...data, noteType: "reply" });

    return db.transaction((tx) => {
      const original = this.findOne(noteId);
      if (!original) throw new NotFoundException("Nota respondida não encontrada.");
      if (original.noteType !== "note") {
        throw new ValidationException("Só é possível responder à nota original.");
      }

      const [reply] = this.insert(tx, { ...values, userId: user.id }, noteRecordInsertSchema, notes);
      if (!reply) throw new DatabaseException("Falha ao criar a resposta.");
      this.insert(tx, { noteId, replyId: reply.id }, noteRepliesInsertSchema, noteReplies);

      for (const behaviorId of behaviorIds) this.insert(tx, { noteId: reply.id, behaviorId }, noteBehaviorInsertSchema, noteBehaviors);
      for (const emotionId of emotionIds) this.insert(tx, { noteId: reply.id, emotionId }, noteEmotionsInsertSchema, noteEmotions);
      for (const imageUrl of images) this.insert(tx, { noteId: reply.id, imageUrl }, noteImagesInsertSchema, noteImages);
      for (const reactionId of reactionIds) this.insert(tx, { noteId: reply.id, reactionId }, noteReactionsInsertSchema, noteReactions);
      for (const thoughtsId of thoughtIds) this.insert(tx, { noteId: reply.id, thoughtsId }, noteThoughtsInsertSchema, noteThoughts);

      const note = this.findOne(noteId);
      if (!note) throw new DatabaseException("Falha ao consultar a nota respondida.");
      return note;
    });
  }

  public static update(noteId: number, data: NoteUpdate): Note {
    const user = AuthRepository.getSession();
    const {
      noteBehaviors: behaviorIds, noteEmotions: emotionIds,
      noteImages: images, noteReactions: reactionIds, noteThoughts: thoughtIds,
      ...values
    } = noteUpdateSchema.parse(data);

    return db.transaction((tx) => {
      const [updated] = tx.update(notes)
        .set({ ...values, updatedAt: new Date() })
        .where(and(eq(notes.id, noteId), eq(notes.userId, user.id), isNull(notes.deletedAt)))
        .returning().all();
      if (!updated) throw new NotFoundException("Nota não encontrada.");

      if (behaviorIds) {
        tx.delete(noteBehaviors).where(eq(noteBehaviors.noteId, noteId)).run();
        for (const behaviorId of behaviorIds) this.insert(tx, { noteId, behaviorId }, noteBehaviorInsertSchema, noteBehaviors);
      }
      if (emotionIds) {
        tx.delete(noteEmotions).where(eq(noteEmotions.noteId, noteId)).run();
        for (const emotionId of emotionIds) this.insert(tx, { noteId, emotionId }, noteEmotionsInsertSchema, noteEmotions);
      }
      if (images) {
        tx.delete(noteImages).where(eq(noteImages.noteId, noteId)).run();
        for (const imageUrl of images) this.insert(tx, { noteId, imageUrl }, noteImagesInsertSchema, noteImages);
      }
      if (reactionIds) {
        tx.delete(noteReactions).where(eq(noteReactions.noteId, noteId)).run();
        for (const reactionId of reactionIds) this.insert(tx, { noteId, reactionId }, noteReactionsInsertSchema, noteReactions);
      }
      if (thoughtIds) {
        tx.delete(noteThoughts).where(eq(noteThoughts.noteId, noteId)).run();
        for (const thoughtsId of thoughtIds) this.insert(tx, { noteId, thoughtsId }, noteThoughtsInsertSchema, noteThoughts);
      }

      const note = this.findOne(noteId);
      if (!note) throw new DatabaseException("Falha ao consultar a nota atualizada.");
      return note;
    });
  }

  public static delete(noteId: number) {
    const user = AuthRepository.getSession();

    return db.update(notes)
      .set({ deletedAt: new Date() })
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id), isNull(notes.deletedAt)))
      .returning().all();
  }

  public static restore(noteId: number) {
    const user = AuthRepository.getSession();

    return db.update(notes)
      .set({ deletedAt: null })
      .where(and(eq(notes.id, noteId), eq(notes.userId, user.id), isNotNull(notes.deletedAt)))
      .returning().all();
  }

  public static stats() {
    const user = AuthRepository.getSession();
    const userNoteImages = db
      .select({ id: noteImages.id })
      .from(noteImages)
      .innerJoin(notes, eq(noteImages.noteId, notes.id))
      .where(and(eq(notes.userId, user.id), isNull(notes.deletedAt)));

    return (
      db
        .select({
          notesCount: db.$count(
            notes,
            and(eq(notes.userId, user.id), eq(notes.noteType, "note"), isNull(notes.deletedAt)),
          ),
          threadsCount: db.$count(
            notes,
            and(eq(notes.userId, user.id), eq(notes.noteType, "reply"), isNull(notes.deletedAt)),
          ),
          likeCount: db.$count(
            notes,
            and(eq(notes.userId, user.id), eq(notes.liked, true), isNull(notes.deletedAt)),
          ),
          mediaCount: sql<number>`${db.$count(
            profileImages,
            eq(profileImages.userId, user.id),
          )} + ${db.$count(userNoteImages)}`,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .get() ?? {
        notesCount: 0,
        threadsCount: 0,
        likeCount: 0,
        mediaCount: 0,
      }
    );
  }

  public static profileData({ limit, offset = 0 }: { limit?: number; offset?: number } = {}) {
    const user = AuthRepository.getSession();

    const userNotes = this.findAll({ limit, offset });

    const userThreads = db.query.notes.findMany({
      where: and(eq(notes.userId, user.id), eq(notes.noteType, "reply"), isNull(notes.deletedAt)),
      orderBy: [desc(notes.id)],
      limit,
      offset,
      with: this.withThread,
    }).sync();

    const userLiked = db.query.notes.findMany({
      where: and(eq(notes.userId, user.id), isNull(notes.deletedAt), eq(notes.liked, true)),
      orderBy: [desc(notes.fixed), desc(notes.id)],
      limit,
      offset,
      with: this.withThread,
    }).sync();

    const fromProfile = db
      .select({
        id: profileImages.id,
        url: profileImages.url,
        source: sql<"avatar" | "banner" | "note">`${profileImages.type}`.as("source"),
        noteId: sql<number | null>`null`.as("noteId"),
      })
      .from(profileImages)
      .where(eq(profileImages.userId, user.id));

    const fromNotes = db
      .select({
        id: noteImages.id,
        url: noteImages.imageUrl,
        source: sql<"avatar" | "banner" | "note">`${"note"}`.as("source"),
        noteId: sql<number | null>`${noteImages.noteId}`.as("noteId"),
      })
      .from(noteImages)
      .innerJoin(notes, eq(noteImages.noteId, notes.id))
      .where(and(eq(notes.userId, user.id), isNull(notes.deletedAt)));

    const mediaQuery = unionAll(fromProfile, fromNotes);
    const media = limit !== undefined
      ? mediaQuery.limit(limit).offset(offset).all()
      : mediaQuery.all();

    return {
      notes: userNotes,
      threads: userThreads,
      liked: userLiked,
      media,
    };
  }
}

export type NoteDateRange = { start: Date; end: Date };
export type ProfileData = ReturnType<typeof NoteRepository.profileData>;
export type ProfileMediaItem = ProfileData["media"][number];
