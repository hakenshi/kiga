import { moods } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  moodRowSelectSchema,
  noteRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const moodSelectSchema = moodRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  notes: noteRowSelectSchema.array().optional(),
});
export const moodInsertSchema = createInsertSchema(moods);
export const moodUpdateSchema = moodInsertSchema.partial();
