import { reactions } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  categoryRowSelectSchema,
  noteReactionRowSelectSchema,
  reactionRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const reactionSelectSchema = reactionRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  category: categoryRowSelectSchema.nullable().optional(),
  noteReactions: noteReactionRowSelectSchema.array().optional(),
});
export const reactionInsertSchema = createInsertSchema(reactions, {
  name: (schema) => schema.trim().min(1, "Informe o nome da reação"),
});
export const reactionUpdateSchema = reactionInsertSchema.partial();
export const reactionCreateFormSchema = reactionInsertSchema.pick({
  name: true,
  categoryId: true,
});
