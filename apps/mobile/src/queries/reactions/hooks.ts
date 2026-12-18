import { useQuery } from "@tanstack/react-query";
import { reactionQueries } from "./queries";

export function useReactions() {
  const { data = [] } = useQuery(reactionQueries.list());

  return data;
}
