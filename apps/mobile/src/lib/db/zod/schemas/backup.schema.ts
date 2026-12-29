import z from "zod";

export const createBackupSchema = z.object({
  password: z
    .string()
    .trim()
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
});

export const restoreLocalBackupSchema = z.object({
  password: z
    .string()
    .trim()
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
  fileUri: z.string().trim().min(1, "Selecione um arquivo de backup."),
});

export const restoreCloudBackupSchema = z.object({
  password: z
    .string()
    .trim()
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
  backupId: z.string().trim().min(1, "Selecione um backup da nuvem."),
});
