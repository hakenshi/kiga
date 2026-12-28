import type { z } from "zod/v4";
import type {
  profileImageInsertSchema,
  profileImageSelectSchema,
  registerIdentityStepSchema,
  registerSchema,
  userInsertBaseSchema,
  userInsertSchema,
  userUpdateSchema,
  userWithRelationsSchema,
} from "../schemas/auth.schema";
import type {
  changePasswordSchema,
  loginSchema,
  registerProfileStepSchema,
  registerSecurityStepSchema,
} from "@kiga/validation/mobile/schemas/auth.schema";
import type { userSelectBaseSchema } from "../schemas/rows.schema";

declare global {
  interface Buffer extends Uint8Array { }

  type UserBase = z.infer<typeof userSelectBaseSchema>;
  type UserInsertBase = z.infer<typeof userInsertBaseSchema>;
  type UserInsert = z.infer<typeof userInsertSchema>;
  type UserUpdate = z.output<typeof userUpdateSchema>;
  type UserUpdateInput = z.input<typeof userUpdateSchema>;
  type ProfileImage = z.infer<typeof profileImageSelectSchema>;
  type ProfileImageInsert = z.infer<typeof profileImageInsertSchema>;
  type UserWithRelations = z.infer<typeof userWithRelationsSchema>;
  type User = UserWithRelations;

  type LoginSchema = z.infer<typeof loginSchema>;
  type ResetPasswordSchema = z.infer<typeof resetPasswordSchema>
  type ChangePasswordSchema = z.infer<typeof changePasswordSchema>;
  type RegisterSchema = {
    input: z.input<typeof registerSchema>;
    output: z.output<typeof registerSchema>;
    full: z.infer<typeof registerSchema>;
  };
  type RegisterProfileStepSchema = {
    input: z.input<typeof registerProfileStepSchema>;
    output: z.output<typeof registerProfileStepSchema>;
  };
  type RegisterSecurityStepSchema = {
    input: z.input<typeof registerSecurityStepSchema>;
    output: z.output<typeof registerSecurityStepSchema>;
  };
  type RegisterIdentityStepSchema = {
    input: z.input<typeof registerIdentityStepSchema>;
    output: z.output<typeof registerIdentityStepSchema>;
  };
  type ProfileUpdateSchema = {
    input: z.input<typeof userUpdateSchema>;
    output: z.output<typeof userUpdateSchema>;
    full: z.infer<typeof userUpdateSchema>;
  };
}
