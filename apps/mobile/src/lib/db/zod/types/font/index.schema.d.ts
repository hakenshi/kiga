import type { z } from "zod/v4";
import type {
  fontBaseInsertSchema,
  fontsUpdateSchema,
} from "@/lib/db/zod/schemas/font/index.schema";
import type { fontSelectSchema } from "@/lib/db/zod/schemas/rows.schema";

declare global {
  type Font = z.infer<typeof fontSelectSchema>;
  type FontInsert = z.infer<typeof fontBaseInsertSchema>;
  type FontUpdate = z.infer<typeof fontsUpdateSchema>;
}
