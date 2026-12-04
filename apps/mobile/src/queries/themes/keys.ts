export const themeKeys = {
  all: (userId: number) => ["themes", userId] as const,
  list: (userId: number) => [...themeKeys.all(userId), "list"] as const,
  findOne: (userId: number, themeId: number) => [...themeKeys.all(userId), "findOne", themeId] as const,
};
