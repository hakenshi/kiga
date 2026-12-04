import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { ThemeRepository } from "@/repositories/theme-repository";
import { themeKeys } from "./keys";

export const themeQueries = {
  list: (enabled = true) => {
    const { id: userId } = AuthRepository.getSession();
    const read = () => ThemeRepository.findMany();
    return queryOptions({
      queryKey: themeKeys.list(userId),
      enabled,
      queryFn: read,
      initialData: enabled ? () => readInitialData(read) : undefined,
    });
  },
  findOne: (themeId: string | number) => {
    const { id: userId } = AuthRepository.getSession();
    const id = Number(themeId);
    const valid = Number.isInteger(id) && id > 0;
    const read = () => (valid ? ThemeRepository.findOne(id) ?? null : null);
    return queryOptions({
      queryKey: themeKeys.findOne(userId, id),
      enabled: valid,
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
};
