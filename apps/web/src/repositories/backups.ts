import "server-only";

import type { ObjectId } from "mongodb";
import { backupsCollection } from "@/lib/mongo/collections";
import type { BackupsDocument } from "@/lib/mongo/models/backups";

export function createBackup(backup: BackupsDocument) {
  return backupsCollection.insertOne(backup);
}

export function findBackupsByPatient(patientId: ObjectId) {
  return backupsCollection
    .find({ patientId })
    .sort({ createdAt: -1 })
    .toArray();
}

export function findBackupById(backupId: ObjectId) {
  return backupsCollection.findOne({ _id: backupId });
}
