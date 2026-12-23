import { beforeAll, beforeEach, expect, test } from "bun:test";
import type { PatitentsDocument } from "@/lib/mongo/models/patients";
import { getPatient, getPatients } from "@/queries/patients";
import { createNote, deleteNote } from "@/repositories/notes";
import {
  createPatient,
  deletePatient,
  findPatient,
  updatePatient,
} from "@/repositories/patients";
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
let patientId: string;

beforeAll(async () => {
  owner = await registerTherapist();
  other = await registerTherapist();
  patient = makePatient(owner.id);
  patientId = patient._id.toHexString();
  await createPatient(patient);
});

beforeEach(() => useSession(owner.cookie));

test("a lista só contém o resumo e o perfil só exibe imagens ativas", async () => {
  expect(await getPatients()).toEqual([
    {
      id: patientId,
      firstName: "Ana",
      secondName: "Dias",
      avatar: "avatar-atual",
    },
  ]);
  expect((await getPatient(patientId))?.profileImages).toEqual([
    { type: "avatar", url: "avatar-atual" },
  ]);
  expect(await getPatients(patientId)).toEqual([]);
});

test("outro terapeuta não abre o perfil mesmo sabendo o ID", async () => {
  useSession(other.cookie);
  expect(await getPatients()).toEqual([]);
  expect(await getPatient(patientId)).toBeNull();
});

test("sem sessão, bloqueia as consultas", async () => {
  useSession("");
  await expect(getPatients()).rejects.toThrow("Sessão necessária");
  await expect(getPatient(patientId)).rejects.toThrow("Sessão necessária");
});

test("edita o paciente e impede excluir quem tem notas", async () => {
  const local = makePatient(other.id);
  await createPatient(local);
  await updatePatient({ ...local, firstName: "Maria" });
  expect((await findPatient(other.id, local._id))?.firstName).toBe("Maria");

  const note = makeNote(local, 1);
  await createNote(note);
  await expect(deletePatient(other.id, local._id)).rejects.toThrow(
    "possui registros",
  );
  await deleteNote(other.id, local._id, note._id);
  expect((await deletePatient(other.id, local._id)).deletedCount).toBe(1);
});
