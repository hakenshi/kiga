import type { ThemeVariant } from "@/lib/db/schema";

export const themeKeys = {
  root: ["themes"] as const,
  all: (userId: number) => [...themeKeys.root, userId] as const,
  list: (userId: number | null, variant: ThemeVariant) =>
    [...themeKeys.root, userId, "list", variant] as const,
  findOne: (userId: number, themeId: number) =>
    [...themeKeys.all(userId), "findOne", themeId] as const,
};
