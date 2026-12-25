export const reactionKeys = {
  all: (userId: number) => ["reactions", userId] as const,
  uncategorized: (userId: number, query: string) =>
    [
      ...reactionKeys.all(userId),
      "uncategorized",
      { query: query.trim() },
    ] as const,
  list: (userId: number, query: string, categoryId?: number) =>
    [
      ...reactionKeys.all(userId),
      "list",
      { query: query.trim(), categoryId },
    ] as const,
};
