import { noteReactions } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  noteReactionRowSelectSchema,
  noteRowSelectSchema,
  reactionRowSelectSchema,
} from "../rows.schema";

export const noteReactionsSelectSchema = noteReactionRowSelectSchema.extend({
  note: noteRowSelectSchema.optional(),
  reaction: reactionRowSelectSchema.optional(),
});
export const noteReactionsInsertSchema = createInsertSchema(noteReactions).omit(
  {
    id: true,
  },
);
