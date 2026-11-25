import { noteImages } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import { noteImageRowSelectSchema, noteRowSelectSchema } from "../rows.schema";

export const noteImagesSelectSchema = noteImageRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
});
export const noteImagesInsertSchema = createInsertSchema(noteImages).omit({
  id: true,
});
