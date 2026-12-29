export const backupKeys = {
  root: ["backups"] as const,
  cloudList: (userId: number | null) =>
    [...backupKeys.root, "cloud", userId] as const,
};
