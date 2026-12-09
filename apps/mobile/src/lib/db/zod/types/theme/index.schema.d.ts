import type { z } from "zod/v4";
import type { themesSelectSchema } from "@/lib/db/zod/schemas/rows.schema";
import {
  themeInsertSchema,
  type themeBaseInsertSchema,
  type themesUpdateSchema,
} from "@/lib/db/zod/schemas/theme/index.schema";

declare global {
  type Theme = z.infer<typeof themesSelectSchema>;
  type ThemeInsert = z.infer<typeof themeInsertSchema>;
  type ThemeUpdate = z.infer<typeof themesUpdateSchema>;
}
