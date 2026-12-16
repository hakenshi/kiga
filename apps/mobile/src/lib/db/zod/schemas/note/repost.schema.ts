import { noteReposts } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import { noteRepostRowSelectSchema, noteRowSelectSchema } from "../rows.schema";

export const noteRepostSelectSchema = noteRepostRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  repost: noteRowSelectSchema.optional(),
});
export const noteRepostInsertSchema = createInsertSchema(noteReposts).omit({
  id: true,
});
