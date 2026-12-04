import { useMutation, useQuery } from "@tanstack/react-query";
import type { GroupedTheme } from "@/repositories/theme-repository";
import { themeMutations } from "./mutations";
import { themeQueries } from "./queries";

const emptyThemes: GroupedTheme[] = [];

export function useThemes({ enabled = true }: { enabled?: boolean } = {}) {
  const { data = emptyThemes } = useQuery(themeQueries.list(enabled));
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
