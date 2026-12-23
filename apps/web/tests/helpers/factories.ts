import { ObjectId } from "mongodb";
import { auth } from "@/lib/better-auth";
import type { NotesDocument } from "@/lib/mongo/models/notes";
import type { PatitentsDocument } from "@/lib/mongo/models/patients";
import { sessionCookie, useSession } from "./session";

/** Cadastra uma conta nova, com email único, e deixa a sessão dela ativa. */
export async function registerTherapist(name = "Terapeuta") {
  useSession("");
  const email = `${crypto.randomUUID()}@example.org`;
  const { user } = await auth.api.signUpEmail({
    body: { name, email, password: crypto.randomUUID() },
  });
  return { id: new ObjectId(user.id), email, cookie: sessionCookie() };
}

export type Therapist = Awaited<ReturnType<typeof registerTherapist>>;

export function makePatient(userId: ObjectId): PatitentsDocument {
  return {
    _id: new ObjectId(),
    userId,
    firstName: "Ana",
    secondName: "Dias",
    birthDate: new Date("1990-01-01"),
    gender: "female",
    profileImages: [
      {
        _id: new ObjectId(),
        type: "avatar",
        active: false,
        url: "avatar-antigo",
      },
      {
        _id: new ObjectId(),
        type: "avatar",
        active: true,
        url: "avatar-atual",
      },
    ],
    createdAt: new Date(),
  };
}

export function makeNote(
  patient: PatitentsDocument,
  externalNoteId: number,
): NotesDocument {
  return {
    _id: new ObjectId(),
    userId: patient.userId,
    patientId: patient._id,
    externalNoteId,
    type: "note",
    content: "Registro de teste",
    cretedAt: new Date(),
    mood: { name: "Bem", color: "green", icon: "smile" },
    images: { _id: new ObjectId(), imageurl: "imagem-da-nota" },
  };
}
