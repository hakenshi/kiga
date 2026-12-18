import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { BehaviorRepository } from "@/repositories/behavior-repository";
import { noteKeys } from "@/queries/notes/keys";
import { behaviorKeys } from "./keys";

export const behaviorMutations = {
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
