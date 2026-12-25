import { mutationOptions } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import { userInsertBaseSchema } from "@/lib/db/zod/schemas/auth.schema";
import { noteKeys } from "@/queries/notes/keys";
import { AuthRepository } from "@/repositories/auth-repository";
import { useAuthStore } from "@/stores/auth-store";
import { useRegisterStore } from "@/stores/register-store";
import { useToastStore } from "@/stores/toast-store";

export const authMutations = {
  login: () =>
    mutationOptions({
      mutationFn: (data: LoginSchema) => AuthRepository.login(data),
      onSuccess: (user) => {
        useAuthStore.getState().setUser({ user, isAuthenticated: true });
      },
    }),
  register: () =>
    mutationOptions({
      mutationFn: async () => {
        const { register } = useRegisterStore.getState();
        const parsed = userInsertBaseSchema.parse(register);
        const password = await Crypto.digestStringAsync(
          Crypto.CryptoDigestAlgorithm.MD5,
          parsed.password,
        );

        return AuthRepository.register({
          ...parsed,
          password,
        });
      },
      onSuccess: (createdUser) => {
        useRegisterStore.getState().reset();
        useAuthStore
          .getState()
          .setUser({ user: createdUser, isAuthenticated: true });
      },
    }),
  changePassword: () =>
    mutationOptions({
      mutationFn: (data: ChangePasswordSchema) =>
        AuthRepository.changePassword(data),
      onSuccess: () => {
        useToastStore.getState().showInfo("Senha alterada.");
      },
    }),
  updateProfile: () =>
    mutationOptions({
      mutationFn: async (data: UserUpdateInput) =>
        AuthRepository.updateProfile(data),
      onSuccess: (updatedUser, _data, _result, { client }) => {
        useAuthStore.getState().updateUser(updatedUser);
        return Promise.all([
          client.invalidateQueries({
            queryKey: noteKeys.stats(updatedUser.id),
          }),
          client.invalidateQueries({
            queryKey: noteKeys.profileData(updatedUser.id),
          }),
        ]);
      },
    }),
};
