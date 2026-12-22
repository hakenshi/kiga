import { envSchema } from "@kiga/env/web/schemas/env.schema";
import type { Env } from "@kiga/env/web/types/env.types";

export const env: Env = envSchema.parse(process.env);
