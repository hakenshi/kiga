import { notes } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import z from "zod";
import {
  moodRowSelectSchema,
  noteRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";
import { noteBehaviorSelectSchema } from "./behavior.schema";
import { noteEmotionsSelectSchema } from "./emotion.schema";
import { noteImagesSelectSchema } from "./image.schema";
import { noteReactionsSelectSchema } from "./reaction.schema";
import { noteRepliesSelectSchema } from "./reply.schema";
import { noteRepostSelectSchema } from "./repost.schema";
import { noteThoughtsSelectSchema } from "./thought.schema";

const noteWithoutThreadSelectSchema = noteRowSelectSchema.extend({
  user: userSelectBaseSchema.optional(),
  mood: moodRowSelectSchema.nullable().optional(),
  noteReactions: noteReactionsSelectSchema
    .partial({ id: true, noteId: true, reactionId: true })
    .array()
    .optional(),
  noteThoughts: noteThoughtsSelectSchema
    .partial({ id: true, noteId: true, thoughtsId: true })
    .array()
    .optional(),
  noteEmotions: noteEmotionsSelectSchema
    .partial({ id: true, noteId: true, emotionId: true })
    .array()
    .optional(),
  noteBehaviors: noteBehaviorSelectSchema
    .partial({ id: true, noteId: true, behaviorId: true })
    .array()
    .optional(),
  noteImages: noteImagesSelectSchema
    .partial({ noteId: true })
    .array()
    .optional(),
  reposts: noteRepostSelectSchema.array().optional(),
});

export const noteSelectSchema = noteWithoutThreadSelectSchema.extend({
  repostSource: noteRepostSelectSchema
    .partial({ id: true, noteId: true, repostId: true })
    .extend({ note: noteWithoutThreadSelectSchema.optional() })
    .array()
    .optional(),
  thread: noteRepliesSelectSchema
    .partial({ id: true, noteId: true, replyId: true })
    .extend({ reply: noteWithoutThreadSelectSchema.optional() })
    .array()
    .optional(),
});

export const noteRecordInsertSchema = createInsertSchema(notes);

const noteInsertBaseSchema = noteRecordInsertSchema
  .extend({
    noteBehaviors: z.array(z.number()).optional(),
    noteEmotions: z.array(z.number()).optional(),
    noteImages: z.array(z.string()).optional(),
    noteReactions: z.array(z.number()).optional(),
    noteThoughts: z.array(z.number()).optional(),
  })
  .omit({
    createdAt: true,
    deletedAt: true,
    updatedAt: true,
  });

export const noteInsertSchema = noteInsertBaseSchema.omit({
  id: true,
  userId: true,
});

export const noteUpdateSchema = noteInsertBaseSchema.partial().omit({
  id: true,
  userId: true,
});
