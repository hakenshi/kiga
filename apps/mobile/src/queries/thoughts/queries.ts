import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThoughtRepository } from "@/repositories/thought-repository";
import { thoughtKeys } from "./keys";

export const thoughtQueries = {
  list: (query = "") => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: thoughtKeys.list(userId, query),
      queryFn: () => ThoughtRepository.search(query),
      initialData: () => readInitialData(() => ThoughtRepository.search(query)),
    });
  },
};
