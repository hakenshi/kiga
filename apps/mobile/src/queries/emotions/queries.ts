import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { EmotionRepository } from "@/repositories/emotion-repository";
import { emotionKeys } from "./keys";

export function hasEmotion(
  emotions: ReturnType<typeof EmotionRepository.search>,
  name: string,
  uncategorized: ReturnType<typeof EmotionRepository.findUncategorized> = [],
) {
  const value = name.trim().toLowerCase();
  if (!value) return false;
  return (
    uncategorized.some((emotion) => emotion.name.toLowerCase() === value) ||
    emotions.some((category) =>
      category.emotions.some((emotion) => emotion.name.toLowerCase() === value),
    )
  );
}
export const emotionQueries = {
  list: (query = "", categoryId?: number) => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: emotionKeys.list(userId, query, categoryId),
      queryFn: () => EmotionRepository.search(query, categoryId),
      initialData: () =>
        readInitialData(() => EmotionRepository.search(query, categoryId)),
    });
  },
  uncategorized: (query = "") => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: emotionKeys.uncategorized(userId, query),
      queryFn: () => EmotionRepository.findUncategorized(query),
      initialData: () =>
        readInitialData(() => EmotionRepository.findUncategorized(query)),
    });
  },
};
