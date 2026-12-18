import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { ReactionRepository } from "@/repositories/reaction-repository";
import { reactionKeys } from "./keys";

export const reactionQueries = {
  uncategorized: () => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: reactionKeys.uncategorized(userId),
      queryFn: () => ReactionRepository.findUncategorized(),
      initialData: () =>
        readInitialData(() => ReactionRepository.findUncategorized()),
    });
  },
  list: (query = "", categoryId?: number) => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: reactionKeys.list(userId, query, categoryId),
      queryFn: () => ReactionRepository.search(query, categoryId),
      initialData: () =>
        readInitialData(() => ReactionRepository.search(query, categoryId)),
    });
  },
};
