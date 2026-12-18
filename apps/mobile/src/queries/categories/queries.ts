import { queryOptions } from "@tanstack/react-query";
import type { CategoryType } from "@/lib/db/schema";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { CategoryRepository } from "@/repositories/category-repository";
import { categoryKeys } from "./keys";

export const categoryQueries = {
  list: (query = "", type?: CategoryType) => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: categoryKeys.list(userId, query, type),
      queryFn: () => CategoryRepository.search(query, type),
      initialData: () =>
        readInitialData(() => CategoryRepository.search(query, type)),
    });
  },
};
