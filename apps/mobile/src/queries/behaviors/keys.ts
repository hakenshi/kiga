export const behaviorKeys = {
  all: (userId: number) => ["behaviors", userId] as const,
  uncategorized: (userId: number, query: string) =>
    [
      ...behaviorKeys.all(userId),
      "uncategorized",
      { query: query.trim() },
    ] as const,
  list: (userId: number, query: string, categoryId?: number) =>
    [
      ...behaviorKeys.all(userId),
      "list",
      { query: query.trim(), categoryId },
    ] as const,
};
