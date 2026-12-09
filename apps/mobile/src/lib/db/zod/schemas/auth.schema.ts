import { createInsertSchema } from "drizzle-zod";
import { format, isFuture, isValid, parse } from "date-fns";
import { z } from "zod/v4";
import {
  bannerColorEnum,
  genderEnum,
  profileImages,
  profileImageTypeEnum,
  pronounEnum,
  users,
} from "../../schema";
import { behaviorSelectSchema } from "./behavior/index.schema";
import { categorySelectSchema } from "./category/index.schema";
import { emotionSelectSchema } from "./emotion/index.schema";
import { moodSelectSchema } from "./mood/index.schema";
import { reactionSelectSchema } from "./reaction/index.schema";
import { thoughtSelectSchema } from "./thought/index.schema";
import { noteSelectSchema } from "./note/index.schema";
import { profileImageRowSelectSchema, sessionRowSelectSchema, userSelectBaseSchema } from "./rows.schema";

export const profileImageSelectSchema = profileImageRowSelectSchema.extend({
  user: userSelectBaseSchema.optional(),
});

export const sessionSelectSchema = sessionRowSelectSchema.extend({
  user: userSelectBaseSchema.optional(),
});

const birthDateSchema = z.string({ error: "Insira uma data válida" }).trim().min(1, "Informe uma data de nascimento").transform((v, ctx) => {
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

const birthDateUpdateSchema = z.custom<Date | string>(
  (v) => v instanceof Date || typeof v === "string",
  { error: "Insira uma data válida" },
).transform((v, ctx) => {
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

// ─── TABELAS BASE (INSERT SCHEMAS VIA DRIZZLE-ZOD) ─────────────────────────
export const userInsertBaseSchema = createInsertSchema(users, {
  username: z
    .string({ error: "Informe o nome de usuário" })
    .trim()
    .min(1, "Informe o nome de usuário")
    .min(3, "O nome de usuário deve ter no mínimo 3 caracteres"),
  password: z
    .string({ error: "Informe a senha" })
    .min(1, "Informe a senha")
    .min(3, "A senha deve ter no mínimo 3 caracteres"),
  pin: z
    .string({ error: "Informe o PIN de segurança" })
    .min(1, "Informe o PIN de segurança")
    .regex(/^\d+$/, "O PIN deve conter apenas números")
    .min(4, "O PIN deve ter no mínimo 4 dígitos")
    .max(6, "O PIN deve ter no máximo 6 dígitos"),
  firstName: z
    .string({ error: "Informe o primeiro nome" })
    .trim()
    .min(1, "Informe o primeiro nome")
    .min(2, "O primeiro nome deve ter no mínimo 2 caracteres"),
  secondName: z
    .string({ error: "Informe o sobrenome" })
    .trim()
    .min(1, "Informe o sobrenome")
    .min(2, "O sobrenome deve ter no mínimo 2 caracteres"),
  birthDate: z.date({ error: "Informe uma data de nascimento" }),
  gender: z.enum(genderEnum, { error: "Selecione um gênero" }),
  pronoun: z.enum(pronounEnum, { error: "Selecione um pronome" }),
  bannerColor: z.enum(bannerColorEnum, { error: "Selecione uma cor de capa" }).optional(),
}).omit({
  createdAt: true,
  uiFontOverride: true,
  noteFontOverride: true,
});

export const userInsertSchema = userInsertBaseSchema.transform((data) => ({
  ...data,
  username: data.username.trim(),
  password: data.password.trim(),
  firstName: data.firstName.trim(),
  secondName: data.secondName.trim(),
}));

export const userUpdateSchema = userInsertBaseSchema
  .omit({ id: true })
  .extend({
    birthDate: birthDateUpdateSchema,
    avatarUrl: z.string().trim(),
    bannerUrl: z.string().trim(),
  })
  .partial();

export const profileImageInsertSchema = createInsertSchema(profileImages, {
  type: z.enum(profileImageTypeEnum).optional(),
  url: (s) => s.trim().min(1, "Informe o endereço da imagem"),
});

// ─── SCHEMAS DE AUTENTICAÇÃO E CADASTRO ────────────────────────────────────
export const loginSchema = userInsertBaseSchema.pick({
  username: true,
  password: true,
});

const registerBaseSchema = userInsertBaseSchema.extend({
  confirmPassword: z
    .string({ error: "Confirme sua senha" })
    .min(1, "Confirme sua senha"),
  birthDate: birthDateSchema,
}).omit({
  id: true,
});

export const registerSchema = registerBaseSchema
  .partial()
  .refine(({ password, confirmPassword }) => !confirmPassword || !password || confirmPassword === password, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export const registerProfileStepSchema = registerBaseSchema.pick({
  firstName: true,
  secondName: true,
  username: true,
  birthDate: true,
});

export const registerSecurityStepSchema = registerBaseSchema
  .pick({
    password: true,
    confirmPassword: true,
  })
  .refine(({ password, confirmPassword }) => confirmPassword === password, {
    message: "As senhas não coincidem",
    path: ["confirmPassword"],
  });

export const registerIdentityStepSchema = registerBaseSchema.pick({
  gender: true,
  pronoun: true,
});

export const registerPinStepSchema = registerBaseSchema.pick({
  pin: true,
});

// ─── USUÁRIO COMPLETO COM RELACIONAMENTOS (SESSÃO) ─────────────────────────
export const userWithRelationsSchema = userSelectBaseSchema.extend({
  categories: z.array(categorySelectSchema).optional(),
  emotions: z.array(emotionSelectSchema).optional(),
  thoughts: z.array(thoughtSelectSchema).optional(),
  reactions: z.array(reactionSelectSchema).optional(),
  behaviors: z.array(behaviorSelectSchema).optional(),
  moods: z.array(moodSelectSchema).optional(),
  profileImages: z.array(profileImageSelectSchema).optional(),
  notes: z.array(noteSelectSchema).optional(),
  sessions: z.array(sessionSelectSchema).optional(),
});
