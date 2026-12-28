import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { noteKeys } from "@/queries/notes/keys";
import { ThoughtRepository } from "@/repositories/thought-repository";
import { thoughtKeys } from "./keys";

export const thoughtMutations = {
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        id,
        data,
      }: {
        id: number;
        data: Pick<ThoughtUpdate, "name">;
      }) => ThoughtRepository.update(id, { name: data.name }),
      onSuccess: (_thought, _data, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: thoughtKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: ThoughtInsert) => ThoughtRepository.create(data),
      onSuccess: (_thought, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: thoughtKeys.all(userId) }),
    });
  },
  reorder: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => ThoughtRepository.reorder(ids),
      onSuccess: (_res, _ids, _result, { client }) =>
        client.invalidateQueries({ queryKey: thoughtKeys.all(userId) }),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => ThoughtRepository.delete(ids),
      onSuccess: (_deleted, _ids, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: thoughtKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
};
