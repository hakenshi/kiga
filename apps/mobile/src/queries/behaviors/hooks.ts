import { useQuery } from "@tanstack/react-query";
import { behaviorQueries } from "./queries";

export function useBehaviors() {
  const { data = [] } = useQuery(behaviorQueries.list());

  return data;
}
