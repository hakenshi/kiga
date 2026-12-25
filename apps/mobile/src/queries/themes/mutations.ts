import { mutationOptions } from "@tanstack/react-query";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThemeRepository } from "@/repositories/theme-repository";
import { themeKeys } from "./keys";

export const themeMutations = {
  create: () => {
    return mutationOptions({
      mutationFn: async (data: ThemeInsert) => ThemeRepository.create(data),
      onSuccess: (_theme, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.root }),
    });
  },
  activate: () => {
    return mutationOptions({
      mutationFn: async (themeId: number) => ThemeRepository.activate(themeId),
      onSuccess: ({ variant }, _id, _result, { client }) => {
        const { id: userId } = AuthRepository.getSession();
        client.setQueryData(
          themeKeys.list(userId, variant),
          ThemeRepository.search("", { variant }),
        );
        return client.invalidateQueries({ queryKey: themeKeys.root });
      },
    });
  },
  update: () => {
    return mutationOptions({
      mutationFn: async ({
        themeId,
        data,
      }: {
        themeId: number;
        data: ThemeUpdate;
      }) => ThemeRepository.update(data, themeId),
      onSuccess: (_theme, _variables, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.root }),
    });
  },
  remove: () => {
    return mutationOptions({
      mutationFn: async (themeId: number) => {
        const [theme] = ThemeRepository.delete(themeId);
        if (!theme)
          throw new NotFoundException("Não foi possível excluir o tema.");
        return theme;
      },
      onSuccess: (_theme, _id, _result, { client }) =>
        client.invalidateQueries({ queryKey: themeKeys.root }),
    });
  },
};
