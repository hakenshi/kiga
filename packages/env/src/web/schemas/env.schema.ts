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
});
