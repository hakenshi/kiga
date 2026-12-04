import { mutationOptions } from "@tanstack/react-query";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThemeRepository } from "@/repositories/theme-repository";
import { themeKeys } from "./keys";

export const themeMutations = {
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: ThemeInsert) => ThemeRepository.create(data),
      onSuccess: (_theme, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.all(userId) }),
    });
  },
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({ themeId, data }: { themeId: number; data: ThemeUpdate }) =>
        ThemeRepository.update(data, themeId),
      onSuccess: (_theme, _variables, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.all(userId) }),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (themeId: number) => {
        const [theme] = ThemeRepository.delete(themeId);
        if (!theme) throw new NotFoundException("Não foi possível excluir o tema.");
        return theme;
      },
      onSuccess: (_theme, _id, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.all(userId) }),
    });
  },
};
