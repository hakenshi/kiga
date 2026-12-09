import { useMutation, useQuery } from "@tanstack/react-query";
import { themeMutations } from "./mutations";
import { themeQueries } from "./queries";
import { ThemeVariant } from "@/lib/db/schema";

export function useThemes(variant: ThemeVariant) {
  const { data = [] } = useQuery(themeQueries.list(variant));
  return data;
}

export function useTheme(themeId: string | number) {
  const { data = null } = useQuery(themeQueries.findOne(themeId));
  return data;
}

export function useCreateTheme() {
  return useMutation(themeMutations.create());
}

export function useUpdateTheme() {
  return useMutation(themeMutations.update());
}

export function useDeleteTheme() {
  return useMutation(themeMutations.remove());
}
