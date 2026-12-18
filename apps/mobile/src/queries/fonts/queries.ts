import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { FontRepository } from "@/repositories/font-repository";
import { fontKeys } from "./keys";

export const fontQueries = {
  list: (enabled = true) => {
    const { id: userId } = AuthRepository.getSession();
    const read = () => FontRepository.findMany();
    return queryOptions({
      queryKey: fontKeys.list(userId),
      enabled,
      queryFn: read,
      initialData: enabled ? () => readInitialData(read) : undefined,
    });
  },
  findOne: (fontId: string | number) => {
    const { id: userId } = AuthRepository.getSession();
    const id = Number(fontId);
    const valid = Number.isInteger(id) && id > 0;
    const read = () => (valid ? (FontRepository.findOne(id) ?? null) : null);
    return queryOptions({
      queryKey: fontKeys.findOne(userId, id),
      enabled: valid,
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
};
