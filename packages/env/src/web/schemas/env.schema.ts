import { z } from "zod";

const secret = z.string().min(1);

export const envSchema = z.object({
  DB_URL: z
    .string()
    .regex(/^mongodb(\+srv)?:\/\//, "Deve ser uma URL do MongoDB"),
  BETTER_AUTH_URL: z.url(),
  BETTER_AUTH_SECRET: secret,
  ABACATEPAY_API_KEY: secret,
  ABACATEPAY_WEBHOOK_SECRET: secret,
  ABACATEPAY_PRODUCT_MONTHLY: z.string().min(1),
  ABACATEPAY_PRODUCT_QUARTERLY: z.string().min(1),
  ABACATEPAY_PRODUCT_ANNUALLY: z.string().min(1),
  S3_ENDPOINT: z.url(),
  S3_REGION: z.string().min(1).default("auto"),
  S3_BUCKET: z.string().min(1),
  S3_ACCESS_KEY_ID: secret,
  S3_SECRET_ACCESS_KEY: secret,
  BACKUP_ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-fA-F]{64}$/, "Deve ser uma chave hex de 32 bytes"),
});
