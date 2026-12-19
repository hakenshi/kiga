import "server-only";

import type { ObjectId } from "mongodb";
import { notesCollection, patientsCollection } from "@/lib/mongo/collections";
import type { PatitentsDocument } from "@/lib/mongo/models/patients";

export function createPatient(patient: PatitentsDocument) {
  return patientsCollection.insertOne(patient);
}

export function findPatients(userId: ObjectId, before?: ObjectId) {
  return patientsCollection
    .find({ userId, ...(before && { _id: { $lt: before } }) })
    .sort({ _id: -1 })
    .limit(50)
    .toArray();
}

export function findPatient(userId: ObjectId, patientId: ObjectId) {
  return patientsCollection.findOne({ _id: patientId, userId });
}

export function updatePatient(patient: PatitentsDocument) {
  const {
    _id,
    userId,
    firstName,
    secondName,
    birthDate,
    gender,
    profileImages,
  } = patient;
  return patientsCollection.updateOne(
    { _id, userId },
    { $set: { firstName, secondName, birthDate, gender, profileImages } },
  );
}

export async function deletePatient(userId: ObjectId, patientId: ObjectId) {
  const note = await notesCollection.findOne(
    { patientId },
    { projection: { _id: 1 } },
  );
  if (note) throw new Error("O paciente possui registros no diário.");
  return patientsCollection.deleteOne({ _id: patientId, userId });
}
