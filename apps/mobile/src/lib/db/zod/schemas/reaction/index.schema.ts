import { reactions } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  categoryRowSelectSchema, noteReactionRowSelectSchema, reactionRowSelectSchema, userSelectBaseSchema,
} from "../rows.schema";

export const reactionSelectSchema = reactionRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  category: categoryRowSelectSchema.nullable().optional(),
  noteReactions: noteReactionRowSelectSchema.array().optional(),
});
export const reactionInsertSchema = createInsertSchema(reactions);
export const reactionUpdateSchema = reactionInsertSchema.partial();
