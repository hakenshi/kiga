import { behaviors } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import {
  behaviorRowSelectSchema,
  categoryRowSelectSchema,
  noteBehaviorRowSelectSchema,
  userSelectBaseSchema,
} from "../rows.schema";

export const behaviorSelectSchema = behaviorRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
  category: categoryRowSelectSchema.nullable().optional(),
  noteBehaviors: noteBehaviorRowSelectSchema.array().optional(),
});
export const behaviorInsertSchema = createInsertSchema(behaviors);
export const behaviorUpdateSchema = behaviorInsertSchema.partial();
