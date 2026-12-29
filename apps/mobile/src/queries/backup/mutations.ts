import { mutationOptions } from "@tanstack/react-query";
import * as Sharing from "expo-sharing";
import { BackupRepository } from "@/repositories/backup-repository";
import { useAuthStore } from "@/stores/auth-store";
import { useToastStore } from "@/stores/toast-store";
import { backupKeys } from "./keys";

export const backupMutations = {
  create: () =>
    mutationOptions({
      mutationFn: async (data: CreateBackupSchema) => {
        const file = await BackupRepository.create(data);

        try {
          await Sharing.shareAsync(file.uri, {
            mimeType: "application/octet-stream",
            dialogTitle: "Salvar backup do Kiga",
          });
        } finally {
          if (file.exists) {
            file.delete();
          }
        }
      },
    }),
  createCloud: () =>
    mutationOptions({
      mutationFn: async (data: CreateBackupSchema) => {
        const file = await BackupRepository.create(data);

        try {
          return await BackupRepository.uploadToCloud(file, data);
        } finally {
          if (file.exists) {
            file.delete();
          }
        }
      },
      onSuccess: (_result, _data, _context, { client }) => {
        useToastStore.getState().showInfo("Backup salvo na nuvem.");
        return client.invalidateQueries({ queryKey: backupKeys.root });
      },
    }),
  restoreLocal: () =>
    mutationOptions({
      mutationFn: async (data: RestoreLocalBackupSchema) => {
        const { file, isTempCopy, password } =
          await BackupRepository.prepareLocalFile(data);

        try {
          await BackupRepository.restoreFromFile(file, password);
        } finally {
          if (isTempCopy && file.exists) {
            file.delete();
          }
        }
      },
      onSuccess: () => {
        useAuthStore.getState().reloadSession();
        useToastStore.getState().showInfo("Backup restaurado com sucesso.");
      },
    }),
  restoreCloud: () =>
    mutationOptions({
      mutationFn: async (data: RestoreCloudBackupSchema) => {
        const { dbFile, mediaReplacements, password } =
          await BackupRepository.downloadCloudBackup(data);

        try {
          await BackupRepository.restoreFromFile(dbFile, password);
          BackupRepository.rewriteMediaPaths(mediaReplacements);
        } finally {
          if (dbFile.exists) {
            dbFile.delete();
          }
        }
      },
      onSuccess: () => {
        useAuthStore.getState().reloadSession();
        useToastStore
          .getState()
          .showInfo("Backup restaurado da nuvem com sucesso.");
      },
    }),
};
