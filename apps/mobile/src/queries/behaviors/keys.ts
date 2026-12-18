export const behaviorKeys = {
  all: (userId: number) => ["behaviors", userId] as const,
  list: (userId: number, query: string, categoryId?: number) =>
    [
      ...behaviorKeys.all(userId),
      "list",
      { query: query.trim(), categoryId },
    ] as const,
};
