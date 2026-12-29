import { ObjectId } from "mongodb";

export interface EncryptedPassword {
  ciphertext: string;
  iv: string;
  authTag: string;
}

export interface BackupImage {
  local_path: string;
  path: string;
}

export interface BackupsDocument {
  _id: ObjectId;
  patientId: ObjectId;
  filePath: string;
  password: EncryptedPassword;
  images: BackupImage[];
  createdAt: Date;
}
