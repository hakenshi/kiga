import "server-only";

import { ObjectId } from "mongodb";
import { getCurrentUserId } from "@/lib/better-auth/current-user";
import type { NotesDocument } from "@/lib/mongo/models/notes";
import { findNote, findNotes } from "@/repositories/notes";

function noteSummary(note: NotesDocument) {
  return {
    id: note._id.toHexString(),
    type: note.type,
    ...(note.type !== "note" && {
      parentNoteId: note.parentNoteId.toHexString(),
    }),
    createdAt: note.cretedAt,
    content: note.content,
    mood: note.mood,
  };
}

export async function getNotes(patientId: string, before?: string) {
  const userId = await getCurrentUserId();
  const notes = await findNotes(
    userId,
    ObjectId.createFromHexString(patientId),
    before === undefined ? undefined : ObjectId.createFromHexString(before),
  );
  return notes.map(noteSummary);
}

export async function getNote(patientId: string, id: string) {
  const userId = await getCurrentUserId();
  const note = await findNote(
    userId,
    ObjectId.createFromHexString(patientId),
    ObjectId.createFromHexString(id),
  );
  if (!note) return null;
  return {
    ...noteSummary(note),
    behavior: note.behavior,
    emotions: note.emotions,
    reactions: note.reactions,
    thoughts: note.thoughts,
    imageUrl: note.images?.imageurl,
  };
}
