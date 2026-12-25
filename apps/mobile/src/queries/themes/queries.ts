import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThemeRepository } from "@/repositories/theme-repository";
import { themeKeys } from "./keys";
import { ThemeVariant } from "@/lib/db/schema";

export const themeQueries = {
  list: (userId: number | null, variant: ThemeVariant) => {
    const read = () => ThemeRepository.search("", { variant });
    return queryOptions({
      queryKey: themeKeys.list(userId, variant),
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
  findOne: (themeId: string | number) => {
    const { id: userId } = AuthRepository.getSession();
    const id = Number(themeId);
    const valid = Number.isInteger(id) && id > 0;
    const read = () => (valid ? (ThemeRepository.findOne(id) ?? null) : null);
    return queryOptions({
      queryKey: themeKeys.findOne(userId, id),
      enabled: valid,
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
};
