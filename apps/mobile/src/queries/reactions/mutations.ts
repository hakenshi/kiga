import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { ReactionRepository } from "@/repositories/reaction-repository";
import { noteKeys } from "@/queries/notes/keys";
import { reactionKeys } from "./keys";

export const reactionMutations = {
  remove: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (ids: number[]) => ReactionRepository.delete(ids),
      onSuccess: (_deleted, _ids, _result, { client }) => Promise.all([
        client.invalidateQueries({ queryKey: reactionKeys.all(userId) }),
        client.invalidateQueries({ queryKey: noteKeys.all(userId) }),
      ]),
    });
  },
};
