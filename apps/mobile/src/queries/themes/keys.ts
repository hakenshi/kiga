import type { ThemeVariant } from "@/lib/db/schema";

export const themeKeys = {
  root: ["themes"] as const,
  all: (userId: number) => [...themeKeys.root, userId] as const,
  list: (variant: ThemeVariant) =>
    [...themeKeys.root, "list", variant] as const,
  findOne: (userId: number, themeId: number) =>
    [...themeKeys.all(userId), "findOne", themeId] as const,
};
