import { queryOptions } from "@tanstack/react-query";
import { BackupRepository } from "@/repositories/backup-repository";
import { backupKeys } from "./keys";

export const backupQueries = {
  cloudList: (userId: number | null) =>
    queryOptions({
      queryKey: backupKeys.cloudList(userId),
      enabled: userId !== null,
      staleTime: 0,
      queryFn: () => BackupRepository.listCloud(),
    }),
};
