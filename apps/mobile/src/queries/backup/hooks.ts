import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/auth-store";
import { backupMutations } from "./mutations";
import { backupQueries } from "./queries";

export function useCreateBackup() {
  return useMutation(backupMutations.create());
}

export function useCreateCloudBackup() {
  return useMutation(backupMutations.createCloud());
}

export function useCloudBackups(enabled = true) {
  const userId = useAuthStore((s) => s.user?.id ?? null);
  return useQuery({
    ...backupQueries.cloudList(userId),
    enabled: enabled && userId !== null,
  });
}

export function useRestoreLocalBackup() {
  return useMutation(backupMutations.restoreLocal());
}

export function useRestoreCloudBackup() {
  return useMutation(backupMutations.restoreCloud());
}
