import type { z } from "zod";
import type {
  createBackupSchema,
  restoreCloudBackupSchema,
  restoreLocalBackupSchema,
} from "../schemas/backup.schema";

declare global {
  type CreateBackupSchema = z.infer<typeof createBackupSchema>;
  type RestoreLocalBackupSchema = z.infer<typeof restoreLocalBackupSchema>;
  type RestoreCloudBackupSchema = z.infer<typeof restoreCloudBackupSchema>;
}
