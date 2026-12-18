import type { StatisticsPeriod } from "@/stores/statistics-store";

export const noteKeys = {
  all: (userId: number) => ["notes", userId] as const,
  findAll: (userId: number) => [...noteKeys.all(userId), "findAll"] as const,
  stats: (userId: number) => [...noteKeys.all(userId), "stats"] as const,
  statistics: (userId: number, period: StatisticsPeriod) =>
    [...noteKeys.all(userId), "statistics", period] as const,
  profileData: (userId: number) =>
    [...noteKeys.all(userId), "profileData"] as const,
  search: (userId: number, query: string, dateRange?: NoteDateRange) =>
    [
      ...noteKeys.all(userId),
      "search",
      query.trim(),
      dateRange?.start.getTime() ?? null,
      dateRange?.end.getTime() ?? null,
    ] as const,
  findOne: (userId: number, noteId: number) =>
    [...noteKeys.all(userId), "findOne", noteId] as const,
};
