export const thoughtKeys = {
  all: (userId: number) => ["thoughts", userId] as const,
  list: (userId: number, query: string) =>
    [...thoughtKeys.all(userId), "list", query.trim()] as const,
};
