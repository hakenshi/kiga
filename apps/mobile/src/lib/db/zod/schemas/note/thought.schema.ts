import { noteThoughts } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  noteRowSelectSchema,
  noteThoughtRowSelectSchema,
  thoughtRowSelectSchema,
} from "../rows.schema";

export const noteThoughtsSelectSchema = noteThoughtRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  thought: thoughtRowSelectSchema.optional(),
});
export const noteThoughtsInsertSchema = createInsertSchema(noteThoughts).omit({
  id: true,
});
