import { expect, test } from "bun:test";
import {
  createTableRelationsHelpers,
  extractTablesRelationalConfig,
  Many,
  One,
} from "drizzle-orm";
import type { z } from "zod";
import * as relations from "../../src/lib/db/relations";
import * as schema from "../../src/lib/db/schema";
import {
  profileImageSelectSchema,
  sessionSelectSchema,
  userGenderSelectSchema,
  userPronounSelectSchema,
  userWithRelationsSchema,
} from "../../src/lib/db/zod/schemas/auth.schema";
import { behaviorSelectSchema } from "../../src/lib/db/zod/schemas/behavior/index.schema";
import { categorySelectSchema } from "../../src/lib/db/zod/schemas/category/index.schema";
import { emotionSelectSchema } from "../../src/lib/db/zod/schemas/emotion/index.schema";
import { moodSelectSchema } from "../../src/lib/db/zod/schemas/mood/index.schema";
import { noteBehaviorSelectSchema } from "../../src/lib/db/zod/schemas/note/behavior.schema";
import { noteEmotionsSelectSchema } from "../../src/lib/db/zod/schemas/note/emotion.schema";
import { noteImagesSelectSchema } from "../../src/lib/db/zod/schemas/note/image.schema";
import { noteSelectSchema } from "../../src/lib/db/zod/schemas/note/index.schema";
import { noteReactionsSelectSchema } from "../../src/lib/db/zod/schemas/note/reaction.schema";
import { noteRepliesSelectSchema } from "../../src/lib/db/zod/schemas/note/reply.schema";
import { noteRepostSelectSchema } from "../../src/lib/db/zod/schemas/note/repost.schema";
import { noteThoughtsSelectSchema } from "../../src/lib/db/zod/schemas/note/thought.schema";
import { reactionSelectSchema } from "../../src/lib/db/zod/schemas/reaction/index.schema";
import {
  fontSelectSchema,
  noteRowSelectSchema,
  seedSelectSchema,
  themesSelectSchema,
} from "../../src/lib/db/zod/schemas/rows.schema";
import { thoughtSelectSchema } from "../../src/lib/db/zod/schemas/thought/index.schema";
import { makeNote, user } from "../helpers/fixtures";

test("cada select schema espelha as relações diretas do Drizzle", () => {
  const selectSchemas: Record<string, z.ZodObject> = {
    behaviors: behaviorSelectSchema,
    categories: categorySelectSchema,
    emotions: emotionSelectSchema,
    fonts: fontSelectSchema,
    moods: moodSelectSchema,
    noteBehaviors: noteBehaviorSelectSchema,
    noteEmotions: noteEmotionsSelectSchema,
    noteImages: noteImagesSelectSchema,
    noteReactions: noteReactionsSelectSchema,
    noteReplies: noteRepliesSelectSchema,
    noteReposts: noteRepostSelectSchema,
    noteThoughts: noteThoughtsSelectSchema,
    notes: noteSelectSchema,
    profileImages: profileImageSelectSchema,
    reactions: reactionSelectSchema,
    seeds: seedSelectSchema,
    sessions: sessionSelectSchema,
    themes: themesSelectSchema,
    thoughts: thoughtSelectSchema,
    userGenders: userGenderSelectSchema,
    userPronouns: userPronounSelectSchema,
    users: userWithRelationsSchema,
  };
  const { tables } = extractTablesRelationalConfig(
    { ...schema, ...relations },
    createTableRelationsHelpers,
  );

  expect(Object.keys(selectSchemas).sort()).toEqual(Object.keys(tables).sort());

  for (const [name, table] of Object.entries(tables)) {
    const { shape } = selectSchemas[name];
    const relationKeys = Object.keys(table.relations)
      .filter((key) => !(key in table.columns))
      .sort();
    const fields = Object.keys(shape)
      .filter((key) => !(key in table.columns))
      .sort();
    expect(fields).toEqual(relationKeys);

    for (const [key, relation] of Object.entries(table.relations)) {
      if (key in table.columns) continue;
      const field = shape[key];
      expect(field.safeParse(undefined).success).toBe(true);
      expect(field.safeParse([]).success).toBe(relation instanceof Many);
      expect(field.safeParse(null).success).toBe(
        relation instanceof One &&
          (relation.config?.fields.some((column) => !column.notNull) ?? false),
      );
    }
  }
});

test("uma nota aceita relações selecionadas sem exigir as demais", () => {
  const note = noteRowSelectSchema.parse(makeNote());
  const withRelations = {
    ...note,
    user,
    reposts: [{ id: 1, noteId: note.id, repostId: 2 }],
  };

  expect(noteSelectSchema.parse(note)).toEqual(note);
  expect(noteSelectSchema.parse(withRelations)).toEqual(withRelations);
});

test("a relação user não inclui senha", () => {
  const session = {
    id: 1,
    userId: user.id,
    user: { ...user, password: "segredo" },
  };

  expect(sessionSelectSchema.parse(session)).toEqual({ ...session, user });
});
