import { useMutation, useQuery } from "@tanstack/react-query";
import { fontMutations } from "./mutations";
import { fontQueries } from "./queries";

const emptyFonts: Font[] = [];

export function useFonts({ enabled = true }: { enabled?: boolean } = {}) {
  const { data = emptyFonts } = useQuery(fontQueries.list(enabled));
  return data;
}

export function useFont(fontId: string | number) {
  const { data = null } = useQuery(fontQueries.findOne(fontId));
  return data;
}

export function useCreateFont() {
  return useMutation(fontMutations.create());
}

export function useUpdateFont() {
  return useMutation(fontMutations.update());
}

export function useDeleteFont() {
  return useMutation(fontMutations.remove());
}
