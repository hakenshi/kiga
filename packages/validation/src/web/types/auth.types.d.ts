import type { z } from "zod";
import type {
  loginSchema,
  recoverPasswordSchema,
  signUpSchema,
} from "../schemas/auth.schema";

export type LoginSchema = z.infer<typeof loginSchema>;
export type SignUpSchema = z.infer<typeof signUpSchema>;
export type RecoverPasswordSchema = z.infer<typeof recoverPasswordSchema>;
