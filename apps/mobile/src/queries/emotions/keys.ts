export const emotionKeys = {
  all: (userId: number) => ["emotions", userId] as const,
  list: (userId: number, query: string, categoryId?: number) =>
    [...emotionKeys.all(userId), "list", { query: query.trim(), categoryId }] as const,
};
