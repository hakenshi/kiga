import { z } from "zod";

/** Tudo aqui vai para o navegador: nunca coloque segredos. */
export const envSchema = z.object({
  PRO_PAGE_URL: z.url(),
});
