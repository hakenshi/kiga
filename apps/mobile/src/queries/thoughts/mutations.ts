import { mutationOptions } from "@tanstack/react-query";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThoughtRepository } from "@/repositories/thought-repository";
import { thoughtKeys } from "./keys";

export const thoughtMutations = {
  create: () => {
    const { id: userId } = AuthRepository.getSession();
    return mutationOptions({
      mutationFn: async (data: ThoughtInsert) => ThoughtRepository.create(data),
      onSuccess: (_thought, _data, _result, { client }) =>
        client.invalidateQueries({ queryKey: thoughtKeys.all(userId) }),
    });
  },
};
