import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { MoodRepository } from "@/repositories/mood-repository";
import { moodKeys } from "./keys";

export const moodQueries = {
  list: (query = "") => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: moodKeys.list(userId, query),
      queryFn: () => MoodRepository.search(query),
      initialData: () => readInitialData(() => MoodRepository.search(query)),
    });
  },
};
