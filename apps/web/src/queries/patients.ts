import "server-only";

import { ObjectId } from "mongodb";
import { getCurrentUserId } from "@/lib/better-auth/current-user";
import { findPatient, findPatients } from "@/repositories/patients";

export async function getPatients(before?: string) {
  const userId = await getCurrentUserId();
  const patients = await findPatients(
    userId,
    before === undefined ? undefined : ObjectId.createFromHexString(before),
  );
  return patients.map(({ _id, firstName, secondName, profileImages }) => ({
    id: _id.toHexString(),
    firstName,
    secondName,
    avatar: profileImages.find(
      (image) => image.active && image.type === "avatar",
    )?.url,
  }));
}

export async function getPatient(id: string) {
  const userId = await getCurrentUserId();
  const patient = await findPatient(userId, ObjectId.createFromHexString(id));
  if (!patient) return null;

  const { firstName, secondName, birthDate, gender, profileImages } = patient;
  return {
    id: patient._id.toHexString(),
    firstName,
    secondName,
    birthDate,
    gender,
    profileImages: profileImages
      .filter((image) => image.active)
      .map(({ type, url }) => ({ type, url })),
  };
}

