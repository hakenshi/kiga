import { themes } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";

export const themeBaseInsertSchema = createInsertSchema(themes)
export const themesUpdateSchema = themeBaseInsertSchema.partial()
