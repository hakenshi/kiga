import { emotions } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  categoryRowSelectSchema,
  emotionRowSelectSchema,
  noteEmotionRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const emotionSelectSchema = emotionRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  category: categoryRowSelectSchema.nullable().optional(),
  noteEmotions: noteEmotionRowSelectSchema.array().optional(),
});
export const emotionInsertSchema = createInsertSchema(emotions, {
  name: (schema) => schema.trim().min(1, "Informe o nome da emoção"),
});
export const emotionUpdateSchema = emotionInsertSchema.partial();
export const emotionCreateFormSchema = emotionInsertSchema.pick({
  name: true,
  categoryId: true,
});
