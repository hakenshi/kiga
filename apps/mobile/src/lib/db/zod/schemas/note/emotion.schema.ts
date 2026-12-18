import { noteEmotions } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  emotionRowSelectSchema,
  noteEmotionRowSelectSchema,
  noteRowSelectSchema,
} from "../rows.schema";

export const noteEmotionsSelectSchema = noteEmotionRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  emotion: emotionRowSelectSchema.optional(),
});
export const noteEmotionsInsertSchema = createInsertSchema(noteEmotions).omit({
  id: true,
});
