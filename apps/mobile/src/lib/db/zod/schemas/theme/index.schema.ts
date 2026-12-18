import { themes } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";

export const themeBaseInsertSchema = createInsertSchema(themes, {
  name: (schema) => schema.trim().min(1, "Informe um nome para o tema."),
});
export const themeInsertSchema = themeBaseInsertSchema.omit({
  id: true,
  userId: true,
});
export const themesUpdateSchema = themeBaseInsertSchema.partial();
