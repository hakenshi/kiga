export const emotionKeys = {
  all: (userId: number) => ["emotions", userId] as const,
  list: (userId: number, query: string, categoryId?: number) =>
    [
      ...emotionKeys.all(userId),
      "list",
      { query: query.trim(), categoryId },
    ] as const,
  uncategorized: (userId: number, query: string) =>
    [
      ...emotionKeys.all(userId),
      "uncategorized",
      { query: query.trim() },
    ] as const,
};
