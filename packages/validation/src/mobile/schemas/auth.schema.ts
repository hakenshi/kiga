import { format, isFuture, isValid, parse } from "date-fns";
import { z } from "zod";

import {
  confirmPassword,
  password,
  passwordMismatch,
} from "../../password.schema";

export const username = z
  .string({ error: "Informe o nome de usuário" })
  .trim()
  .min(1, "Informe o nome de usuário")
  .min(3, "O nome de usuário deve ter no mínimo 3 caracteres");

export const email = z
  .email({ error: "Informe o seu email" })
  .trim()
  .min(1, "Informe o nome de usuário")
  .min(3, "O nome de usuário deve ter no mínimo 3 caracteres");

export const firstName = z
  .string({ error: "Informe o primeiro nome" })
  .trim()
  .min(1, "Informe o primeiro nome")
  .min(2, "O primeiro nome deve ter no mínimo 2 caracteres");

export const secondName = z
  .string({ error: "Informe o sobrenome" })
  .trim()
  .min(1, "Informe o sobrenome")
  .min(2, "O sobrenome deve ter no mínimo 2 caracteres");

export const birthDateSchema = z
  .string({ error: "Insira uma data válida" })
  .trim()
  .min(1, "Informe uma data de nascimento")
  .transform((v, ctx) => {
    const date = parse(v, "dd/MM/yyyy", new Date());
    if (!isValid(date) || format(date, "dd/MM/yyyy") !== v) {
      ctx.addIssue({
        code: "custom",
        message: "Data inválida, use DD/MM/YYYY",
      });
      return z.NEVER;
    }
    return date;
  })
  .refine((d) => d.getFullYear() >= 1920, {
    message: "Ano de nascimento inválido",
  })
  .refine((d) => !isFuture(d), {
    message: "Você não é um viajante do tempo.",
  });

export const birthDateUpdateSchema = z
  .custom<Date | string>((v) => v instanceof Date || typeof v === "string", {
    error: "Insira uma data válida",
  })
  .transform((v, ctx) => {
    if (v instanceof Date) {
      if (!isValid(v)) {
        ctx.addIssue({
          code: "custom",
          message: "Data inválida, use DD/MM/YYYY",
        });
        return z.NEVER;
      }
      return v;
    }

    const trimmed = v.trim();
    if (trimmed.length === 0) {
      ctx.addIssue({
        code: "custom",
        message: "Informe uma data de nascimento",
      });
      return z.NEVER;
    }

    const date = parse(trimmed, "dd/MM/yyyy", new Date());
    if (!isValid(date) || format(date, "dd/MM/yyyy") !== trimmed) {
      ctx.addIssue({
        code: "custom",
        message: "Data inválida, use DD/MM/YYYY",
      });
      return z.NEVER;
    }
    return date;
  })
  .refine((d) => d.getFullYear() >= 1920, {
    message: "Ano de nascimento inválido",
  })
  .refine((d) => !isFuture(d), {
    message: "Você não é um viajante do tempo.",
  });

export const loginSchema = z.object({ username, password });

export const registerProfileStepSchema = z.object({
  firstName,
  secondName,
  email,
  username,
  birthDate: birthDateSchema,
});

export const resetPasswordSchema = z.object()

export const registerSecurityStepSchema = z
  .object({ password, confirmPassword })
  .refine(
    ({ password, confirmPassword }) => confirmPassword === password,
    passwordMismatch,
  );

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ error: "Informe a senha atual" })
      .min(1, "Informe a senha atual"),
    password,
    confirmPassword,
  })
  .refine(
    ({ password, confirmPassword }) => confirmPassword === password,
    passwordMismatch,
  );
