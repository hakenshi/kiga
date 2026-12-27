import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import {
  birthDateSchema,
  birthDateUpdateSchema,
  firstName,
  secondName,
  username,
} from "@kiga/validation/mobile/schemas/auth.schema";
import {
  confirmPassword,
  password,
  passwordMismatch,
} from "@kiga/validation/password.schema";
import {
  bannerColorEnum,
  genderEnum,
  profileImageTypeEnum,
  pronounEnum,
} from "../../enums";
import { profileImages, users } from "../../schema";
import { behaviorSelectSchema } from "./behavior/index.schema";
import { categorySelectSchema } from "./category/index.schema";
import { emotionSelectSchema } from "./emotion/index.schema";
import { moodSelectSchema } from "./mood/index.schema";
import { reactionSelectSchema } from "./reaction/index.schema";
import { thoughtSelectSchema } from "./thought/index.schema";
import { noteSelectSchema } from "./note/index.schema";
import {
  profileImageRowSelectSchema,
  sessionRowSelectSchema,
  userGenderRowSelectSchema,
  userPronounRowSelectSchema,
  userSelectBaseSchema,
} from "./rows.schema";

export const profileImageSelectSchema = profileImageRowSelectSchema.extend({
  user: userSelectBaseSchema.optional(),
});

export const userGenderSelectSchema = userGenderRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
});

export const userPronounSelectSchema = userPronounRowSelectSchema.extend({
  user: userSelectBaseSchema.nullable().optional(),
});

export const sessionSelectSchema = sessionRowSelectSchema.extend({
  user: userSelectBaseSchema.optional(),
});

// ─── TABELAS BASE (INSERT SCHEMAS VIA DRIZZLE-ZOD) ─────────────────────────
export const userInsertBaseSchema = createInsertSchema(users, {
  username,
  password,
  firstName,
  secondName,
  birthDate: z.date({ error: "Informe uma data de nascimento" }),
  bannerColor: z
    .enum(bannerColorEnum, { error: "Selecione uma cor de capa" })
    .optional(),
})
  .omit({
    createdAt: true,
    uiFontOverride: true,
    noteFontOverride: true,
    lightTheme: true,
    darkTheme: true,
  })
  .extend({
    gender: z
      .array(z.enum(genderEnum), { error: "Selecione um gênero" })
      .min(1, "Selecione um gênero"),
    pronoun: z
      .array(z.enum(pronounEnum), { error: "Selecione um pronome" })
      .min(1, "Selecione um pronome"),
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
const registerBaseSchema = userInsertBaseSchema
  .extend({
    confirmPassword,
    birthDate: birthDateSchema,
  })
  .omit({
    id: true,
  });

export const registerSchema = registerBaseSchema
  .partial()
  .refine(
    ({ password, confirmPassword }) =>
      !confirmPassword || !password || confirmPassword === password,
    passwordMismatch,
  );

export const registerIdentityStepSchema = registerBaseSchema.pick({
  gender: true,
  pronoun: true,
});

// ─── USUÁRIO COMPLETO COM RELACIONAMENTOS (SESSÃO) ─────────────────────────
export const userWithRelationsSchema = userSelectBaseSchema.extend({
  categories: z.array(categorySelectSchema).optional(),
  emotions: z.array(emotionSelectSchema).optional(),
  thoughts: z.array(thoughtSelectSchema).optional(),
  reactions: z.array(reactionSelectSchema).optional(),
  behaviors: z.array(behaviorSelectSchema).optional(),
  moods: z.array(moodSelectSchema).optional(),
  genders: z.array(userGenderSelectSchema).optional(),
  pronouns: z.array(userPronounSelectSchema).optional(),
  profileImages: z.array(profileImageSelectSchema).optional(),
  notes: z.array(noteSelectSchema).optional(),
  sessions: z.array(sessionSelectSchema).optional(),
});
