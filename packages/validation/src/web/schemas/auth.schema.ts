import { z } from "zod";
import { password } from "../../password.schema";

const email = z.email("Informe um email válido");
const name = z
  .string("Informe um nome")
  .trim()
  .min(3, "O nome precisa ter no mínimo 3 caracteres");

export const loginSchema = z.strictObject({ email, password });

export const signUpSchema = z.strictObject({ name, email, password });

export const recoverPasswordSchema = z.strictObject({
  email,
  password: z.string(),
});
