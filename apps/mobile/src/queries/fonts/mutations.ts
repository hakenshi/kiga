import { mutationOptions, type QueryClient } from "@tanstack/react-query";
import { NotFoundException } from "@/lib/exceptions/not-found/index.exception";
import { themeKeys } from "@/queries/themes/keys";
import { AuthRepository } from "@/repositories/auth-repository";
import { FontRepository } from "@/repositories/font-repository";
import { fontKeys } from "./keys";

function invalidateFonts(client: QueryClient, userId: number) {
  return Promise.all([
    client.invalidateQueries({ queryKey: fontKeys.all(userId) }),
    client.invalidateQueries({ queryKey: themeKeys.all(userId) }),
  ]);
}

export const fontMutations = {
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: FontInsert) => FontRepository.create(data),
      onSuccess: (_font, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: fontKeys.all(userId) }),
    });
  },
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        fontId,
        data,
      }: {
        fontId: number;
        data: FontUpdate;
      }) => FontRepository.update(data, fontId),
      onSuccess: (_font, _variables, _result, { client }) =>
        invalidateFonts(client, userId),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (fontId: number) => {
        const [font] = FontRepository.delete(fontId);
        if (!font)
          throw new NotFoundException("Não foi possível excluir a fonte.");
        return font;
      },
      onSuccess: (_font, _id, _result, { client }) =>
        invalidateFonts(client, userId),
    });
  },
};
