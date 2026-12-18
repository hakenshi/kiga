import { useQuery } from "@tanstack/react-query";
import { emotionQueries } from "./queries";

export function useEmotions() {
  const { data = [] } = useQuery(emotionQueries.list());
  return data;
}
