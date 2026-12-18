import { fonts } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";

export const fontBaseInsertSchema = createInsertSchema(fonts);
export const fontsUpdateSchema = fontBaseInsertSchema.partial();
