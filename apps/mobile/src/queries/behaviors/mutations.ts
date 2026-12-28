import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { BehaviorRepository } from "@/repositories/behavior-repository";
import { noteKeys } from "@/queries/notes/keys";
import { behaviorKeys } from "./keys";

export const behaviorMutations = {
  update: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async ({
        id,
        data,
      }: {
        id: number;
        data: BehaviorCreateForm;
      }) => BehaviorRepository.update(id, data),
      onSuccess: (_behavior, _data, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: behaviorKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: BehaviorCreateForm) =>
        BehaviorRepository.create(data),
      onSuccess: (_behavior, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: behaviorKeys.all(userId) }),
    });
  },
  reorder: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => BehaviorRepository.reorder(ids),
      onSuccess: (_res, _ids, _result, { client }) =>
        client.invalidateQueries({ queryKey: behaviorKeys.all(userId) }),
    });
  },
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => BehaviorRepository.delete(ids),
      onSuccess: (_deleted, _ids, _result, { client }) =>
        Promise.all([
          client.invalidateQueries({ queryKey: behaviorKeys.all(userId) }),
          client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
        ]),
    });
  },
};
