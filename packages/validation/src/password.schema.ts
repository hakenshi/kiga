import { z } from "zod";

export const password = z
  .string({ error: "Informe a senha" })
  .min(1, "Informe a senha")
  .min(3, "A senha deve ter no mínimo 3 caracteres");

export const confirmPassword = z
  .string({ error: "Confirme sua senha" })
  .min(1, "Confirme sua senha");

export const passwordMismatch = {
  message: "As senhas não coincidem",
  path: ["confirmPassword"],
};
