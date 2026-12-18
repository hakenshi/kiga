import { noteReplies } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import { noteReplyRowSelectSchema, noteRowSelectSchema } from "../rows.schema";

export const noteRepliesSelectSchema = noteReplyRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  reply: noteRowSelectSchema.optional(),
});
export const noteRepliesInsertSchema = createInsertSchema(noteReplies).omit({
  id: true,
});
