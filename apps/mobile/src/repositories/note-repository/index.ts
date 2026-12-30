import db from "@/lib/db";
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
  profileImages,
  reactions,
  thoughts,
  users,
} from "@/lib/db/schema";
import { noteBehaviorInsertSchema } from "@/lib/db/zod/schemas/note/behavior.schema";
import { noteEmotionsInsertSchema } from "@/lib/db/zod/schemas/note/emotion.schema";
import { noteImagesInsertSchema } from "@/lib/db/zod/schemas/note/image.schema";
import {
  noteInsertSchema,
  noteRecordInsertSchema,
  noteUpdateSchema,
} from "@/lib/db/zod/schemas/note/index.schema";
import { noteReactionsInsertSchema } from "@/lib/db/zod/schemas/note/reaction.schema";
import { noteRepliesInsertSchema } from "@/lib/db/zod/schemas/note/reply.schema";
import { noteRepostInsertSchema } from "@/lib/db/zod/schemas/note/repost.schema";
import { noteThoughtsInsertSchema } from "@/lib/db/zod/schemas/note/thought.schema";
import { DatabaseException } from "@/lib/exceptions/database/index.exception";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { ValidationException } from "@/lib/exceptions/validation/index.exception";
import {
  and,
  asc,
  desc,
  eq,
  exists,
  gte,
  inArray,
  isNotNull,
  isNull,
  like,
  lte,
  notExists,
  sql,
} from "drizzle-orm";
import {
  eachDayOfInterval,
  endOfDay,
  endOfWeek,
  format,
  startOfDay,
  startOfWeek,
  subDays,
  subWeeks,
} from "date-fns";
import { unionAll } from "drizzle-orm/sqlite-core";
import type { StatisticsPeriod } from "@/stores/statistics-store";
import { BaseRepository } from "../base-repository";
import { AuthRepository } from "../auth-repository";

export class NoteRepository extends BaseRepository {
  private static toDayKey(date: Date) {
    return format(date, "yyyy-MM-dd");
  }
  private static readonly PERIOD_DAYS: Record<StatisticsPeriod, number> = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  };

  private static readonly HEATMAP_WEEKS = 15;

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
    repostSource: {
      columns: {},
      where: ({ noteId }: Pick<typeof noteReposts, "noteId">) =>
        exists(
          db
            .select({ id: notes.id })
            .from(notes)
            .where(
              and(
                eq(notes.id, noteId),
                eq(notes.userId, AuthRepository.getSession().id),
                isNull(notes.deletedAt),
              ),
            ),
        ),
      with: { note: { with: NoteRepository.noteRelations } },
    },
    thread: {
      columns: {},
      extras: {},
      where: ({ replyId }: Pick<typeof noteReplies, "replyId">) =>
        exists(
          db
            .select({ id: notes.id })
            .from(notes)
            .where(
              and(
                eq(notes.id, replyId),
                eq(notes.userId, AuthRepository.getSession().id),
                isNull(notes.deletedAt),
              ),
            ),
        ),
      orderBy: [asc(noteReplies.id)],
      with: { reply: { with: NoteRepository.noteRelations } },
    },
  };

  public static findAll({
    limit,
    offset = 0,
  }: { limit?: number; offset?: number } = {}) {
    const user = AuthRepository.getSession();
    return db.query.notes
      .findMany({
        where: and(
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
          inArray(notes.noteType, ["note", "repost"]),
        ),
        orderBy: [desc(notes.fixed), desc(notes.id)],
        limit,
        offset,
        with: this.withThread,
      })
      .sync();
  }

  public static findNoteDates(): Date[] {
    const user = AuthRepository.getSession();

    return db
      .select({ date: notes.date })
      .from(notes)
      .where(
        and(
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
          inArray(notes.noteType, ["note", "repost"]),
        ),
      )
      .all()
      .map(({ date }) => date);
  }

  public static findOne(noteId: number): Note | undefined {
    const user = AuthRepository.getSession();
    const deletedParent = db
      .select({ id: noteReplies.id })
      .from(noteReplies)
      .innerJoin(notes, eq(noteReplies.noteId, notes.id))
      .where(and(eq(noteReplies.replyId, noteId), isNotNull(notes.deletedAt)));

    return db.query.notes
      .findFirst({
        where: and(
          eq(notes.id, noteId),
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
          notExists(deletedParent),
        ),
        with: this.withThread,
      })
      .sync();
  }

  public static search(
    query: string,
    dateRange?: NoteDateRange,
    { limit, offset = 0 }: { limit?: number; offset?: number } = {},
  ): Note[] {
    const user = AuthRepository.getSession();
    const text = query.trim();
    if (!text && !dateRange) return [];

    return db.query.notes
      .findMany({
        where: and(
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
          inArray(notes.noteType, ["note", "repost"]),
          text ? like(notes.content, `%${text}%`) : undefined,
          dateRange ? gte(notes.date, dateRange.start) : undefined,
          dateRange ? lte(notes.date, dateRange.end) : undefined,
        ),
        orderBy: [desc(notes.fixed), desc(notes.id)],
        limit,
        offset,
        with: this.withThread,
      })
      .sync();
  }

  public static create(data: NoteInsert): Note {
    const user = AuthRepository.getSession();
    if (data.noteType === "reply") {
      throw new ValidationException(
        "Use a nota original para adicionar uma resposta.",
      );
    }
    if (data.noteType === "repost") {
      throw new ValidationException(
        "Use a nota original para adicionar um repost.",
      );
    }
    const {
      noteBehaviors: behaviorIds = [],
      noteEmotions: emotionIds = [],
      noteImages: images = [],
      noteReactions: reactionIds = [],
      noteThoughts: thoughtIds = [],
      ...values
    } = noteInsertSchema.parse(data);

    return db.transaction((tx) => {
      const [created] = this.insert(
        tx,
        { ...values, userId: user.id, noteType: values.noteType ?? "note" },
        noteRecordInsertSchema,
        notes,
      );
      if (!created) throw new DatabaseException("Falha ao criar nova nota.");

      for (const behaviorId of behaviorIds)
        this.insert(
          tx,
          { noteId: created.id, behaviorId },
          noteBehaviorInsertSchema,
          noteBehaviors,
        );
      for (const emotionId of emotionIds)
        this.insert(
          tx,
          { noteId: created.id, emotionId },
          noteEmotionsInsertSchema,
          noteEmotions,
        );
      for (const imageUrl of images)
        this.insert(
          tx,
          { noteId: created.id, imageUrl },
          noteImagesInsertSchema,
          noteImages,
        );
      for (const reactionId of reactionIds)
        this.insert(
          tx,
          { noteId: created.id, reactionId },
          noteReactionsInsertSchema,
          noteReactions,
        );
      for (const thoughtsId of thoughtIds)
        this.insert(
          tx,
          { noteId: created.id, thoughtsId },
          noteThoughtsInsertSchema,
          noteThoughts,
        );

      const note = this.findOne(created.id);
      if (!note)
        throw new DatabaseException("Falha ao consultar a nota criada.");
      return note;
    });
  }

  public static reply(noteId: number, data: NoteInsert): Note {
    const user = AuthRepository.getSession();
    const {
      noteBehaviors: behaviorIds = [],
      noteEmotions: emotionIds = [],
      noteImages: images = [],
      noteReactions: reactionIds = [],
      noteThoughts: thoughtIds = [],
      ...values
    } = noteInsertSchema.parse({ ...data, noteType: "reply" });

    return db.transaction((tx) => {
      const original = this.findOne(noteId);
      if (!original)
        throw new NotFoundException("Nota respondida não encontrada.");
      if (original.noteType !== "note") {
        throw new ValidationException(
          "Só é possível responder à nota original.",
        );
      }

      const [reply] = this.insert(
        tx,
        { ...values, userId: user.id },
        noteRecordInsertSchema,
        notes,
      );
      if (!reply) throw new DatabaseException("Falha ao criar a resposta.");
      this.insert(
        tx,
        { noteId, replyId: reply.id },
        noteRepliesInsertSchema,
        noteReplies,
      );

      for (const behaviorId of behaviorIds)
        this.insert(
          tx,
          { noteId: reply.id, behaviorId },
          noteBehaviorInsertSchema,
          noteBehaviors,
        );
      for (const emotionId of emotionIds)
        this.insert(
          tx,
          { noteId: reply.id, emotionId },
          noteEmotionsInsertSchema,
          noteEmotions,
        );
      for (const imageUrl of images)
        this.insert(
          tx,
          { noteId: reply.id, imageUrl },
          noteImagesInsertSchema,
          noteImages,
        );
      for (const reactionId of reactionIds)
        this.insert(
          tx,
          { noteId: reply.id, reactionId },
          noteReactionsInsertSchema,
          noteReactions,
        );
      for (const thoughtsId of thoughtIds)
        this.insert(
          tx,
          { noteId: reply.id, thoughtsId },
          noteThoughtsInsertSchema,
          noteThoughts,
        );

      const note = this.findOne(noteId);
      if (!note)
        throw new DatabaseException("Falha ao consultar a nota respondida.");
      return note;
    });
  }

  public static repost(noteId: number, data: NoteInsert): Note {
    const user = AuthRepository.getSession();
    const {
      noteBehaviors: behaviorIds = [],
      noteEmotions: emotionIds = [],
      noteImages: images = [],
      noteReactions: reactionIds = [],
      noteThoughts: thoughtIds = [],
      ...values
    } = noteInsertSchema.parse({ ...data, noteType: "repost" });

    return db.transaction((tx) => {
      const original = this.findOne(noteId);
      if (!original)
        throw new NotFoundException("Nota original não encontrada.");

      const [repost] = this.insert(
        tx,
        { ...values, userId: user.id },
        noteRecordInsertSchema,
        notes,
      );
      if (!repost) throw new DatabaseException("Falha ao criar o repost.");
      this.insert(
        tx,
        { noteId, repostId: repost.id },
        noteRepostInsertSchema,
        noteReposts,
      );

      for (const behaviorId of behaviorIds)
        this.insert(
          tx,
          { noteId: repost.id, behaviorId },
          noteBehaviorInsertSchema,
          noteBehaviors,
        );
      for (const emotionId of emotionIds)
        this.insert(
          tx,
          { noteId: repost.id, emotionId },
          noteEmotionsInsertSchema,
          noteEmotions,
        );
      for (const imageUrl of images)
        this.insert(
          tx,
          { noteId: repost.id, imageUrl },
          noteImagesInsertSchema,
          noteImages,
        );
      for (const reactionId of reactionIds)
        this.insert(
          tx,
          { noteId: repost.id, reactionId },
          noteReactionsInsertSchema,
          noteReactions,
        );
      for (const thoughtsId of thoughtIds)
        this.insert(
          tx,
          { noteId: repost.id, thoughtsId },
          noteThoughtsInsertSchema,
          noteThoughts,
        );

      const note = this.findOne(repost.id);
      if (!note)
        throw new DatabaseException("Falha ao consultar o repost criado.");
      return note;
    });
  }

  public static update(noteId: number, data: NoteUpdate): Note {
    const user = AuthRepository.getSession();
    const {
      noteBehaviors: behaviorIds,
      noteEmotions: emotionIds,
      noteImages: images,
      noteReactions: reactionIds,
      noteThoughts: thoughtIds,
      ...values
    } = noteUpdateSchema.parse(data);

    return db.transaction((tx) => {
      const [updated] = tx
        .update(notes)
        .set({ ...values, updatedAt: new Date() })
        .where(
          and(
            eq(notes.id, noteId),
            eq(notes.userId, user.id),
            isNull(notes.deletedAt),
          ),
        )
        .returning()
        .all();
      if (!updated) throw new NotFoundException("Nota não encontrada.");

      if (behaviorIds) {
        tx.delete(noteBehaviors).where(eq(noteBehaviors.noteId, noteId)).run();
        for (const behaviorId of behaviorIds)
          this.insert(
            tx,
            { noteId, behaviorId },
            noteBehaviorInsertSchema,
            noteBehaviors,
          );
      }
      if (emotionIds) {
        tx.delete(noteEmotions).where(eq(noteEmotions.noteId, noteId)).run();
        for (const emotionId of emotionIds)
          this.insert(
            tx,
            { noteId, emotionId },
            noteEmotionsInsertSchema,
            noteEmotions,
          );
      }
      if (images) {
        tx.delete(noteImages).where(eq(noteImages.noteId, noteId)).run();
        for (const imageUrl of images)
          this.insert(
            tx,
            { noteId, imageUrl },
            noteImagesInsertSchema,
            noteImages,
          );
      }
      if (reactionIds) {
        tx.delete(noteReactions).where(eq(noteReactions.noteId, noteId)).run();
        for (const reactionId of reactionIds)
          this.insert(
            tx,
            { noteId, reactionId },
            noteReactionsInsertSchema,
            noteReactions,
          );
      }
      if (thoughtIds) {
        tx.delete(noteThoughts).where(eq(noteThoughts.noteId, noteId)).run();
        for (const thoughtsId of thoughtIds)
          this.insert(
            tx,
            { noteId, thoughtsId },
            noteThoughtsInsertSchema,
            noteThoughts,
          );
      }

      const note = this.findOne(noteId);
      if (!note)
        throw new DatabaseException("Falha ao consultar a nota atualizada.");
      return note;
    });
  }

  public static delete(noteIds: number[]) {
    if (noteIds.length === 0) return [];
    const user = AuthRepository.getSession();

    return db
      .update(notes)
      .set({ deletedAt: new Date() })
      .where(
        and(
          inArray(notes.id, noteIds),
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
        ),
      )
      .returning()
      .all();
  }

  public static restore(noteIds: number[]) {
    if (noteIds.length === 0) return [];
    const user = AuthRepository.getSession();

    return db
      .update(notes)
      .set({ deletedAt: null })
      .where(
        and(
          inArray(notes.id, noteIds),
          eq(notes.userId, user.id),
          isNotNull(notes.deletedAt),
        ),
      )
      .returning()
      .all();
  }

  // Apaga de vez as notas já excluídas, junto com as reflexões delas.
  public static purgeDeleted(noteIds?: number[]) {
    if (noteIds && noteIds.length === 0) return [];

    return db.transaction((tx) => {
      const purged = tx
        .select({ id: notes.id })
        .from(notes)
        .where(
          and(
            isNotNull(notes.deletedAt),
            noteIds === undefined ? undefined : inArray(notes.id, noteIds),
          ),
        )
        .all()
        .map(({ id }) => id);

      if (purged.length === 0) return [];

      const replies = tx
        .select({ id: noteReplies.replyId })
        .from(noteReplies)
        .where(inArray(noteReplies.noteId, purged))
        .all()
        .map(({ id }) => id);

      return tx
        .delete(notes)
        .where(inArray(notes.id, [...purged, ...replies]))
        .returning()
        .all();
    });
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
            and(
              eq(notes.userId, user.id),
              eq(notes.noteType, "note"),
              isNull(notes.deletedAt),
            ),
          ),
          threadsCount: db.$count(
            notes,
            and(
              eq(notes.userId, user.id),
              eq(notes.noteType, "reply"),
              isNull(notes.deletedAt),
            ),
          ),
          likeCount: db.$count(
            notes,
            and(
              eq(notes.userId, user.id),
              eq(notes.liked, true),
              isNull(notes.deletedAt),
            ),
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

  public static profileData({
    limit,
    offset = 0,
  }: { limit?: number; offset?: number } = {}) {
    const user = AuthRepository.getSession();

    const userNotes = this.findAll({ limit, offset });

    const userThreads = db.query.notes
      .findMany({
        where: and(
          eq(notes.userId, user.id),
          eq(notes.noteType, "reply"),
          isNull(notes.deletedAt),
        ),
        orderBy: [desc(notes.id)],
        limit,
        offset,
        with: this.withThread,
      })
      .sync();

    const userLiked = db.query.notes
      .findMany({
        where: and(
          eq(notes.userId, user.id),
          isNull(notes.deletedAt),
          eq(notes.liked, true),
        ),
        orderBy: [desc(notes.fixed), desc(notes.id)],
        limit,
        offset,
        with: this.withThread,
      })
      .sync();

    const fromProfile = db
      .select({
        id: profileImages.id,
        url: profileImages.url,
        source: sql<"avatar" | "banner" | "note">`${profileImages.type}`.as(
          "source",
        ),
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
    const media =
      limit !== undefined
        ? mediaQuery.limit(limit).offset(offset).all()
        : mediaQuery.all();

    return {
      notes: userNotes,
      threads: userThreads,
      liked: userLiked,
      media,
    };
  }

  public static statistics(
    period: StatisticsPeriod,
    now = new Date(),
  ): NoteStatistics {
    const user = AuthRepository.getSession();
    const periodStart = startOfDay(subDays(now, this.PERIOD_DAYS[period] - 1));
    const periodEnd = endOfDay(now);

    const currentWeekStart = startOfWeek(now, { weekStartsOn: 1 });
    const heatmapStart = startOfDay(
      subWeeks(currentWeekStart, this.HEATMAP_WEEKS - 1),
    );
    const heatmapEnd = endOfDay(endOfWeek(now, { weekStartsOn: 1 }));

    const baseNoteCondition = and(
      eq(notes.userId, user.id),
      isNull(notes.deletedAt),
      eq(notes.noteType, "note"),
    );

    const periodNoteCondition = and(
      baseNoteCondition,
      gte(notes.date, periodStart),
      lte(notes.date, periodEnd),
    );

    const countExpr = sql<number>`count(*)`.as("count");
    const dayKeySql = sql<string>`date(${notes.date}, 'unixepoch', 'localtime')`;

    const totalNotes = Number(
      db
        .select({ count: countExpr })
        .from(notes)
        .where(periodNoteCondition)
        .get()?.count ?? 0,
    );

    const threadsCount = Number(
      db
        .select({ count: countExpr })
        .from(notes)
        .where(
          and(
            eq(notes.userId, user.id),
            eq(notes.noteType, "reply"),
            isNull(notes.deletedAt),
            gte(notes.date, periodStart),
            lte(notes.date, periodEnd),
          ),
        )
        .get()?.count ?? 0,
    );

    const topMood = db
      .select({
        moodId: moods.id,
        name: moods.name,
        count: countExpr,
      })
      .from(notes)
      .innerJoin(moods, eq(notes.moodId, moods.id))
      .where(periodNoteCondition)
      .groupBy(moods.id)
      .orderBy(desc(sql`count(*)`), desc(sql`max(${notes.date})`))
      .limit(1)
      .get();

    const activeDayKeys = new Set(
      db
        .selectDistinct({ dayKey: dayKeySql.as("dayKey") })
        .from(notes)
        .where(and(baseNoteCondition, lte(notes.date, periodEnd)))
        .all()
        .map((row) => row.dayKey),
    );

    const today = startOfDay(now);
    const yesterday = subDays(today, 1);
    let cursor: Date | null = null;
    if (activeDayKeys.has(this.toDayKey(today))) {
      cursor = today;
    } else if (activeDayKeys.has(this.toDayKey(yesterday))) {
      cursor = yesterday;
    }

    let streakDays = 0;
    while (cursor && activeDayKeys.has(this.toDayKey(cursor))) {
      streakDays++;
      cursor = subDays(cursor, 1);
    }

    const heatmapMoodRows = db
      .select({
        dayKey: dayKeySql.as("dayKey"),
        moodId: moods.id,
        moodName: moods.name,
        count: countExpr,
      })
      .from(notes)
      .innerJoin(moods, eq(notes.moodId, moods.id))
      .where(
        and(
          baseNoteCondition,
          gte(notes.date, heatmapStart),
          lte(notes.date, heatmapEnd),
        ),
      )
      .groupBy(dayKeySql, moods.id)
      .orderBy(desc(sql`count(*)`), desc(sql`max(${notes.date})`))
      .all();

    const heatmapByDay = new Map<
      string,
      { moodId: number; moodName: string }
    >();
    for (const row of heatmapMoodRows) {
      if (!heatmapByDay.has(row.dayKey)) {
        heatmapByDay.set(row.dayKey, {
          moodId: row.moodId,
          moodName: row.moodName,
        });
      }
    }

    const heatmapDays: HeatmapDayStat[] = eachDayOfInterval({
      start: heatmapStart,
      end: heatmapEnd,
    }).map((date) => {
      const winner = heatmapByDay.get(this.toDayKey(date));
      return {
        date,
        moodId: winner ? winner.moodId : null,
        moodName: winner ? winner.moodName : null,
      };
    });

    const topThoughts = db
      .select({ id: thoughts.id, label: thoughts.name, count: countExpr })
      .from(noteThoughts)
      .innerJoin(notes, eq(noteThoughts.noteId, notes.id))
      .innerJoin(thoughts, eq(noteThoughts.thoughtsId, thoughts.id))
      .where(periodNoteCondition)
      .groupBy(thoughts.id)
      .all()
      .map((row): RecurringPatternStat => ({
        key: `thought-${row.id}`,
        kind: "thought",
        label: row.label,
        icon: null,
        count: Number(row.count),
        percentage:
          totalNotes > 0
            ? Math.min(100, Math.round((Number(row.count) / totalNotes) * 100))
            : 0,
      }));

    const topEmotions = db
      .select({ id: emotions.id, label: emotions.name, count: countExpr })
      .from(noteEmotions)
      .innerJoin(notes, eq(noteEmotions.noteId, notes.id))
      .innerJoin(emotions, eq(noteEmotions.emotionId, emotions.id))
      .where(periodNoteCondition)
      .groupBy(emotions.id)
      .all()
      .map((row): RecurringPatternStat => ({
        key: `emotion-${row.id}`,
        kind: "emotion",
        label: row.label,
        icon: null,
        count: Number(row.count),
        percentage:
          totalNotes > 0
            ? Math.min(100, Math.round((Number(row.count) / totalNotes) * 100))
            : 0,
      }));

    const topReactions = db
      .select({ id: reactions.id, label: reactions.name, count: countExpr })
      .from(noteReactions)
      .innerJoin(notes, eq(noteReactions.noteId, notes.id))
      .innerJoin(reactions, eq(noteReactions.reactionId, reactions.id))
      .where(periodNoteCondition)
      .groupBy(reactions.id)
      .all()
      .map((row): RecurringPatternStat => ({
        key: `reaction-${row.id}`,
        kind: "reaction",
        label: row.label,
        icon: null,
        count: Number(row.count),
        percentage:
          totalNotes > 0
            ? Math.min(100, Math.round((Number(row.count) / totalNotes) * 100))
            : 0,
      }));

    const topBehaviors = db
      .select({
        id: behaviors.id,
        label: behaviors.name,
        icon: behaviors.icon,
        count: countExpr,
      })
      .from(noteBehaviors)
      .innerJoin(notes, eq(noteBehaviors.noteId, notes.id))
      .innerJoin(behaviors, eq(noteBehaviors.behaviorId, behaviors.id))
      .where(and(periodNoteCondition, isNotNull(behaviors.name)))
      .groupBy(behaviors.id)
      .all()
      .map((row): RecurringPatternStat => ({
        key: `behavior-${row.id}`,
        kind: "behavior",
        label: row.label ?? "",
        icon: row.icon,
        count: Number(row.count),
        percentage:
          totalNotes > 0
            ? Math.min(100, Math.round((Number(row.count) / totalNotes) * 100))
            : 0,
      }));

    const patterns = [
      ...topThoughts,
      ...topEmotions,
      ...topReactions,
      ...topBehaviors,
    ]
      .filter((item) => item.label.trim().length > 0)
      .sort(
        (a, b) => b.count - a.count || a.label.localeCompare(b.label, "pt-BR"),
      )
      .slice(0, 4);

    return {
      period,
      totalNotes,
      threadsCount,
      streakDays,
      predominantMood: topMood
        ? {
            moodId: topMood.moodId,
            name: topMood.name,
            count: Number(topMood.count),
            totalNotes,
            percentage:
              totalNotes > 0
                ? Math.round((Number(topMood.count) / totalNotes) * 100)
                : 0,
          }
        : null,
      heatmap: {
        weeksCount: this.HEATMAP_WEEKS,
        activeDays: heatmapByDay.size,
        days: heatmapDays,
      },
      patterns,
    };
  }
}
