import { categories } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  behaviorRowSelectSchema,
  categoryRowSelectSchema,
  emotionRowSelectSchema,
  reactionRowSelectSchema,
  thoughtRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const categorySelectSchema = categoryRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  emotions: emotionRowSelectSchema.array().optional(),
  thoughts: thoughtRowSelectSchema.array().optional(),
  reactions: reactionRowSelectSchema.array().optional(),
  behaviors: behaviorRowSelectSchema.array().optional(),
});
export const categoryInsertSchema = createInsertSchema(categories, {
  name: (schema) => schema.trim().min(1, "Informe o nome da categoria"),
});
export const categoryUpdateSchema = categoryInsertSchema.partial();
export const categoryCreateFormSchema = categoryInsertSchema.pick({
  name: true,
});
