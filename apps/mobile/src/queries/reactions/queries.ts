import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { ReactionRepository } from "@/repositories/reaction-repository";
import { reactionKeys } from "./keys";

export const reactionQueries = {
  uncategorized: (query = "") => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: reactionKeys.uncategorized(userId, query),
      queryFn: () => ReactionRepository.findUncategorized(query),
      initialData: () =>
        readInitialData(() => ReactionRepository.findUncategorized(query)),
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
