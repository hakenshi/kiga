import { useQuery } from "@tanstack/react-query";
import { thoughtQueries } from "./queries";

export function useThoughts() {
  const { data = [] } = useQuery(thoughtQueries.list());
  return data;
}
