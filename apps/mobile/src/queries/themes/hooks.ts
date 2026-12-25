import { useMutation, useQuery } from "@tanstack/react-query";
import { themeMutations } from "./mutations";
import { themeQueries } from "./queries";
import { ThemeVariant } from "@/lib/db/schema";
import { useAuthStore } from "@/stores/auth-store";

export function useThemes(variant: ThemeVariant) {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  const { data = [] } = useQuery(themeQueries.list(userId, variant));
  return data;
}

export function useTheme(themeId: string | number) {
  const { data = null } = useQuery(themeQueries.findOne(themeId));
  return data;
}

export function useCreateTheme() {
  return useMutation(themeMutations.create());
}

export function useActivateTheme() {
  return useMutation(themeMutations.activate());
}

export function useUpdateTheme() {
  return useMutation(themeMutations.update());
}

export function useDeleteTheme() {
  return useMutation(themeMutations.remove());
}
