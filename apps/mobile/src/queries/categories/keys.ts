import type { CategoryType } from "@/lib/db/schema";

export const categoryKeys = {
  all: (userId: number) => ["categories", userId] as const,
  list: (userId: number, query: string, type?: CategoryType) =>
    [
      ...categoryKeys.all(userId),
      "list",
      { query: query.trim(), type },
    ] as const,
};
