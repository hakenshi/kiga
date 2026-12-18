import { thoughts } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  noteThoughtRowSelectSchema,
  thoughtRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const thoughtSelectSchema = thoughtRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  noteThoughts: noteThoughtRowSelectSchema.array().optional(),
});
export const thoughtInsertSchema = createInsertSchema(thoughts, {
  name: (schema) => schema.trim().min(1, "Informe o pensamento"),
});
export const thoughtUpdateSchema = thoughtInsertSchema.partial();
export const thoughtCreateFormSchema = thoughtInsertSchema.pick({ name: true });
