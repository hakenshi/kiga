import { beforeAll, beforeEach, expect, test } from "bun:test";
import type { NotesDocument } from "@/lib/mongo/models/notes";
import type { PatitentsDocument } from "@/lib/mongo/models/patients";
import { getNote, getNotes } from "@/queries/notes";
import {
  createNote,
  deleteNote,
  findNote,
  updateNote,
} from "@/repositories/notes";
import { createPatient } from "@/repositories/patients";
import {
  makeNote,
  makePatient,
  registerTherapist,
  type Therapist,
} from "./helpers/factories";
import { useSession } from "./helpers/session";

let owner: Therapist;
let other: Therapist;
let patient: PatitentsDocument;
let note: NotesDocument;
let patientId: string;
let noteId: string;

beforeAll(async () => {
  owner = await registerTherapist();
  other = await registerTherapist();
  patient = makePatient(owner.id);
  note = makeNote(patient, 1);
  patientId = patient._id.toHexString();
  noteId = note._id.toHexString();
  await createPatient(patient);
  await createNote(note);
});

beforeEach(() => useSession(owner.cookie));

test("o detalhe não expõe identificadores internos ou de importação", async () => {
  const detail = await getNote(patientId, noteId);
  expect(detail).toMatchObject({
    id: noteId,
    content: note.content,
    imageUrl: "imagem-da-nota",
  });
  for (const key of ["_id", "userId", "externalNoteId"])
    expect(detail).not.toHaveProperty(key);
});

test("a lista traz o conteúdo, mas não a imagem", async () => {
  const summary = (await getNotes(patientId)).find(({ id }) => id === noteId);
  expect(summary).toMatchObject({ content: note.content });
  expect(summary).not.toHaveProperty("imageUrl");
});

test("outro terapeuta não abre as notas mesmo sabendo os IDs", async () => {
  useSession(other.cookie);
  await expect(getNotes(patientId)).rejects.toThrow("Paciente não encontrado");
  await expect(getNote(patientId, noteId)).rejects.toThrow(
    "Paciente não encontrado",
  );
});

test("sem sessão, bloqueia as consultas", async () => {
  useSession("");
  await expect(getNotes(patientId)).rejects.toThrow("Sessão necessária");
  await expect(getNote(patientId, noteId)).rejects.toThrow("Sessão necessária");
});

test("o ID local pode se repetir em outro diário, mas não no mesmo", async () => {
  const second = makePatient(owner.id);
  await createPatient(second);
  await createNote(makeNote(second, note.externalNoteId));
  await expect(
    createNote(makeNote(patient, note.externalNoteId)),
  ).rejects.toMatchObject({
    code: 11000,
  });
  expect(await getNote(second._id.toHexString(), noteId)).toBeNull();
});

test("um repost não pode vir da nota de outro diário", async () => {
  const second = makePatient(owner.id);
  await createPatient(second);
  await expect(
    createNote({
      ...makeNote(second, 1),
      type: "repost",
      parentNoteId: note._id,
    }),
  ).rejects.toThrow("Nota de origem inválida");
});

test("respostas e reposts mantêm o vínculo, e uma resposta não aceita outra", async () => {
  const reply = {
    ...makeNote(patient, 2),
    type: "reply" as const,
    parentNoteId: note._id,
  };
  const repost = {
    ...makeNote(patient, 3),
    type: "repost" as const,
    parentNoteId: reply._id,
  };
  await createNote(reply);
  await createNote(repost);

  const replyId = reply._id.toHexString();
  expect(await getNote(patientId, replyId)).toMatchObject({
    type: "reply",
    parentNoteId: noteId,
  });
  expect(await getNote(patientId, repost._id.toHexString())).toMatchObject({
    type: "repost",
    parentNoteId: replyId,
  });
  await expect(
    createNote({
      ...makeNote(patient, 4),
      type: "reply",
      parentNoteId: reply._id,
    }),
  ).rejects.toThrow("Nota de origem inválida");
  await expect(deleteNote(owner.id, patient._id, note._id)).rejects.toThrow(
    "respostas ou reposts",
  );
});

test("edita e exclui uma nota", async () => {
  const local = makePatient(other.id);
  const entry = makeNote(local, 1);
  await createPatient(local);
  await createNote(entry);
  await updateNote({ ...entry, content: "Atualizado" });
  expect((await findNote(other.id, local._id, entry._id))?.content).toBe(
    "Atualizado",
  );
  expect((await deleteNote(other.id, local._id, entry._id)).deletedCount).toBe(
    1,
  );
});
