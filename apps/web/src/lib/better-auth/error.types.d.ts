import type { authClient } from "./client";

export type AuthErrorCode = keyof typeof authClient.$ERROR_CODES;
