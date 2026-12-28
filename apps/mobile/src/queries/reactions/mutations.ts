import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { ReactionRepository } from "@/repositories/reaction-repository";
import { noteKeys } from "@/queries/notes/keys";
import { reactionKeys } from "./keys";

export const reactionMutations = {
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        id,
        data,
      }: {
        id: number;
        data: Pick<ReactionUpdate, "name" | "categoryId">;
      }) => ReactionRepository.update(id, data),
      onSuccess: (_reaction, _data, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: ReactionInsert) =>
        ReactionRepository.create(data),
      onSuccess: (_reaction, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
    });
  },
  reorder: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => ReactionRepository.reorder(ids),
      onSuccess: (_res, _ids, _result, { client }) =>
        client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => ReactionRepository.delete(ids),
      onSuccess: (_deleted, _ids, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
};
