export const fontKeys = {
  all: (userId: number) => ["fonts", userId] as const,
  list: (userId: number) => [...fontKeys.all(userId), "list"] as const,
  findOne: (userId: number, fontId: number) =>
    [...fontKeys.all(userId), "findOne", fontId] as const,
};
