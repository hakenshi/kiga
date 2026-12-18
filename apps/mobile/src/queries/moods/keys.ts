export const moodKeys = {
  all: (userId: number) => ["moods", userId] as const,
  list: (userId: number, query: string) =>
    [...moodKeys.all(userId), "list", query.trim()] as const,
};
