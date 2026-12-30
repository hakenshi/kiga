import { envSchema } from "@kiga/env/landing/schemas/env.schema";
import type { Env } from "@kiga/env/landing/types/env.types";

export const env: Env = envSchema.parse(import.meta.env);

export const assetsUrl = `${env.S3_ENDPOINT.replace(/\/+$/, "")}/${env.S3_BUCKET}/assets`;
