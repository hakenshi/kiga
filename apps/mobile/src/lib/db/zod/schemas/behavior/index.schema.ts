import { behaviors } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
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
export const behaviorCreateFormSchema = behaviorInsertSchema
  .pick({ categoryId: true })
  .extend({
    name: z.string().trim().min(1, "Informe o nome do comportamento"),
  });
