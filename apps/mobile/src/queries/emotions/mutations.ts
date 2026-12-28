import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { EmotionRepository } from "@/repositories/emotion-repository";
import { noteKeys } from "@/queries/notes/keys";
import { emotionKeys } from "./keys";

export const emotionMutations = {
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        id,
        data,
      }: {
        id: number;
        data: Pick<EmotionUpdate, "name" | "categoryId">;
      }) => EmotionRepository.update(id, data),
      onSuccess: (_emotion, _data, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: emotionKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: EmotionInsert) => EmotionRepository.create(data),
      onSuccess: (_emotion, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: emotionKeys.all(userId) }),
    });
  },
  reorder: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => EmotionRepository.reorder(ids),
      onSuccess: (_res, _ids, _result, { client }) =>
        client.invalidateQueries({ queryKey: emotionKeys.all(userId) }),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => EmotionRepository.delete(ids),
      onSuccess: (_deleted, _ids, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: emotionKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
};
