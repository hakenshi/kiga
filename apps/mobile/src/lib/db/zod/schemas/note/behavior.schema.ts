import { noteBehaviors } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  behaviorRowSelectSchema,
  noteBehaviorRowSelectSchema,
  noteRowSelectSchema,
} from "../rows.schema";

export const noteBehaviorSelectSchema = noteBehaviorRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  behavior: behaviorRowSelectSchema.optional(),
});
export const noteBehaviorInsertSchema = createInsertSchema(noteBehaviors).omit({
  id: true,
});
