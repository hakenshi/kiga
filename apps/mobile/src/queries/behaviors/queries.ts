import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { BehaviorRepository } from "@/repositories/behavior-repository";
import { behaviorKeys } from "./keys";

export const behaviorQueries = {
  uncategorized: (query = "") => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: behaviorKeys.uncategorized(userId, query),
      queryFn: () => BehaviorRepository.findUncategorized(query),
      initialData: () =>
        readInitialData(() => BehaviorRepository.findUncategorized(query)),
    });
  },
  list: (query = "", categoryId?: number) => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: behaviorKeys.list(userId, query, categoryId),
      queryFn: () => BehaviorRepository.search(query, categoryId),
      initialData: () =>
        readInitialData(() => BehaviorRepository.search(query, categoryId)),
    });
  },
};
