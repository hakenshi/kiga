import { queryOptions } from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { EmotionRepository } from "@/repositories/emotion-repository";
import { emotionKeys } from "./keys";

export function hasEmotion(emotions: ReturnType<typeof EmotionRepository.search>, name: string) {
  const value = name.trim().toLowerCase();
  return emotions.some(category => category.emotions.some(emotion => emotion.name.toLowerCase() === value));
}

export const emotionQueries = {
  list: (query = "", categoryId?: number) => {
    const { id: userId } = AuthRepository.getSession();
    return queryOptions({
      queryKey: emotionKeys.list(userId, query, categoryId),
      queryFn: () => EmotionRepository.search(query, categoryId),
      initialData: () => readInitialData(() => EmotionRepository.search(query, categoryId)),
    });
  },
};
