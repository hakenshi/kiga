import "server-only";

import type { ObjectId } from "mongodb";
import { notesCollection, patientsCollection } from "@/lib/mongo/collections";
import type { NotesDocument } from "@/lib/mongo/models/notes";

async function checkPatient(userId: ObjectId, patientId: ObjectId) {
  const patient = await patientsCollection.findOne(
    { _id: patientId, userId },
    { projection: { _id: 1 } },
  );
  if (!patient) throw new Error("Paciente não encontrado.");
}

export async function createNote(note: NotesDocument) {
  const { userId, patientId } = note;
  await checkPatient(userId, patientId);
  if (note.type !== "note") {
    const parent = await notesCollection.findOne(
      { _id: note.parentNoteId, userId, patientId },
      { projection: { type: 1 } },
    );
    if (!parent || (note.type === "reply" && parent.type !== "note")) {
      throw new Error("Nota de origem inválida.");
    }
  }
  return notesCollection.insertOne(note);
}

export async function findNotes(
  userId: ObjectId,
  patientId: ObjectId,
  before?: ObjectId,
) {
  await checkPatient(userId, patientId);
  return notesCollection
    .find({ userId, patientId, ...(before && { _id: { $lt: before } }) })
    .sort({ _id: -1 })
    .limit(50)
    .toArray();
}

export async function findNote(
  userId: ObjectId,
  patientId: ObjectId,
  noteId: ObjectId,
) {
  await checkPatient(userId, patientId);
  return notesCollection.findOne({ _id: noteId, userId, patientId });
}

export async function updateNote(note: NotesDocument) {
  const { _id, userId, patientId, externalNoteId, type } = note;
  await checkPatient(userId, patientId);
  return notesCollection.replaceOne(
    {
      _id,
      userId,
      patientId,
      externalNoteId,
      type,
      ...(note.type !== "note" && { parentNoteId: note.parentNoteId }),
    },
    note,
  );
}

export async function deleteNote(
  userId: ObjectId,
  patientId: ObjectId,
  noteId: ObjectId,
) {
  await checkPatient(userId, patientId);
  const child = await notesCollection.findOne(
    { userId, patientId, parentNoteId: noteId },
    { projection: { _id: 1 } },
  );
  if (child) throw new Error("A nota possui respostas ou reposts.");
  return notesCollection.deleteOne({ _id: noteId, userId, patientId });
}
