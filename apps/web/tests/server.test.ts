import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "bun:test";
import { databaseName, sessionCookie, useSession } from "./setup";
import { ObjectId } from "mongodb";
import { Mongo } from "@/lib/mongo";
import { createIndexes } from "@/lib/mongo/create-indexes";
import type { PatitentsDocument } from "@/lib/mongo/models/patients";
import type { NotesDocument } from "@/lib/mongo/models/notes";
import * as patients from "@/repositories/patients";
import * as notes from "@/repositories/notes";
import * as checkouts from "@/repositories/billing/checkouts";
import * as subscriptions from "@/repositories/billing/subscriptions";
import * as events from "@/repositories/billing/webhook-events";

let account: typeof import("@/actions/account");
let session: typeof import("@/lib/better-auth/current-user");
let profiles: typeof import("@/queries/patients");
let diary: typeof import("@/queries/notes");
let billing: typeof import("@/queries/billing");

async function registerTherapist(email: string) {
  useSession("");
  await account.createAccount({
    name: "Terapeuta",
    email,
    password: crypto.randomUUID(),
    confirmPassword: crypto.randomUUID(),
  });
  const user = await session.getCurrentUser();
  return { id: new ObjectId(user.id), cookie: sessionCookie() };
}

function makePatient(userId: ObjectId): PatitentsDocument {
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

function makeNote(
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

let owner: Awaited<ReturnType<typeof registerTherapist>>;
let other: typeof owner;
let patient: PatitentsDocument;
let note: NotesDocument;
let patientId: string;
let noteId: string;

beforeAll(async () => {
  expect(Mongo.db.databaseName).toBe(databaseName);
  await Mongo.db.client.connect();
  await createIndexes();
  // Better Auth creates its indexes on import, after the test database is ready.
  account = await import("@/actions/account");
  session = await import("@/lib/better-auth/current-user");
  profiles = await import("@/queries/patients");
  diary = await import("@/queries/notes");
  billing = await import("@/queries/billing");
  owner = await registerTherapist("ana@example.org");
  other = await registerTherapist("bia@example.org");
  patient = makePatient(owner.id);
  note = makeNote(patient, 1);
  patientId = patient._id.toHexString();
  noteId = note._id.toHexString();
  await patients.createPatient(patient);
  await notes.createNote(note);
});

beforeEach(() => useSession(owner.cookie));

afterAll(async () => {
  useSession("");
  try {
    if (Mongo.db.databaseName !== databaseName) {
      throw new Error("Banco de testes inesperado.");
    }
    await Mongo.db.dropDatabase();
  } finally {
    await Mongo.db.client.close();
  }
});

describe("Conta", () => {
  test("o cadastro inicia uma sessão sem retornar o token", async () => {
    useSession("");
    const result = await account.createAccount({
      name: "Carla",
      email: "carla@example.org",
      password: crypto.randomUUID(),
      confirmPassword: crypto.randomUUID(),
    });
    expect(result).toBeUndefined();
    const user = await session.getCurrentUser();
    expect(user).toMatchObject({ name: "Carla", email: "carla@example.org" });
    expect(user).not.toHaveProperty("token");
  });

  test("a edição afeta apenas a conta da sessão", async () => {
    await account.updateAccount({ name: "Meu perfil" });
    expect((await session.getCurrentUser()).name).toBe("Meu perfil");
    useSession(other.cookie);
    expect((await session.getCurrentUser()).name).toBe("Terapeuta");
  });

  test("rejeita a troca de identidade e campos de controle no perfil", async () => {
    const input = {
      name: "Outro perfil",
      userId: other.id.toHexString(),
      emailVerified: true,
    };
    await expect(account.updateAccount(input)).rejects.toThrow();
    expect((await session.getCurrentUser()).email).toBe("ana@example.org");
  });

  test("sem sessão, bloqueia a edição e todas as consultas privadas", async () => {
    useSession("");
    await expect(
      account.updateAccount({ name: "Sem sessão" }),
    ).rejects.toThrow();
    await expect(session.getCurrentUser()).rejects.toThrow("Sessão necessária");
    await expect(profiles.getPatients()).rejects.toThrow("Sessão necessária");
    await expect(profiles.getPatient(patientId)).rejects.toThrow(
      "Sessão necessária",
    );
    await expect(diary.getNotes(patientId)).rejects.toThrow(
      "Sessão necessária",
    );
    await expect(diary.getNote(patientId, noteId)).rejects.toThrow(
      "Sessão necessária",
    );
    await expect(billing.getPendingCheckout()).rejects.toThrow(
      "Sessão necessária",
    );
    await expect(billing.getSubscription()).rejects.toThrow(
      "Sessão necessária",
    );
  });
});

describe("Pacientes e diário", () => {
  test("a lista só contém o resumo e o perfil só exibe imagens ativas", async () => {
    expect(await profiles.getPatients()).toEqual([
      {
        id: patientId,
        firstName: "Ana",
        secondName: "Dias",
        avatar: "avatar-atual",
      },
    ]);
    expect((await profiles.getPatient(patientId))?.profileImages).toEqual([
      { type: "avatar", url: "avatar-atual" },
    ]);
    expect(await profiles.getPatients(patientId)).toEqual([]);
  });

  test("outro terapeuta não consegue abrir o perfil ou as notas mesmo sabendo os IDs", async () => {
    useSession(other.cookie);
    expect(await profiles.getPatients()).toEqual([]);
    expect(await profiles.getPatient(patientId)).toBeNull();
    await expect(diary.getNotes(patientId)).rejects.toThrow(
      "Paciente não encontrado",
    );
    await expect(diary.getNote(patientId, noteId)).rejects.toThrow(
      "Paciente não encontrado",
    );
  });

  test("o detalhe da nota não expõe identificadores internos ou de importação", async () => {
    const detail = await diary.getNote(patientId, noteId);
    expect(detail).toMatchObject({
      id: noteId,
      content: note.content,
      imageUrl: "imagem-da-nota",
    });
    expect(detail).not.toHaveProperty("userId");
    expect(detail).not.toHaveProperty("externalNoteId");
    expect(detail).not.toHaveProperty("_id");
    const summary = (await diary.getNotes(patientId)).find(
      (item) => item.id === noteId,
    );
    expect(summary).toMatchObject({ content: note.content });
    expect(summary).not.toHaveProperty("imageUrl");
  });

  test("o ID local pode se repetir em outro diário, mas não no mesmo", async () => {
    const second = makePatient(owner.id);
    await patients.createPatient(second);
    const secondNote = makeNote(second, note.externalNoteId);
    await notes.createNote(secondNote);
    await expect(
      notes.createNote(makeNote(patient, note.externalNoteId)),
    ).rejects.toMatchObject({ code: 11000 });
    expect(await diary.getNote(second._id.toHexString(), noteId)).toBeNull();
    await expect(
      notes.createNote({
        ...makeNote(second, 2),
        type: "repost",
        parentNoteId: note._id,
      }),
    ).rejects.toThrow("Nota de origem inválida");
    await notes.deleteNote(owner.id, second._id, secondNote._id);
    await patients.deletePatient(owner.id, second._id);
  });

  test("respostas e reposts mantêm o vínculo e uma resposta não aceita outra resposta", async () => {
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
    await notes.createNote(reply);
    await notes.createNote(repost);
    expect(
      await diary.getNote(patientId, reply._id.toHexString()),
    ).toMatchObject({
      type: "reply",
      parentNoteId: noteId,
    });
    expect(
      await diary.getNote(patientId, repost._id.toHexString()),
    ).toMatchObject({
      type: "repost",
      parentNoteId: reply._id.toHexString(),
    });
    await expect(
      notes.createNote({
        ...makeNote(patient, 4),
        type: "reply",
        parentNoteId: reply._id,
      }),
    ).rejects.toThrow("Nota de origem inválida");
    await expect(
      notes.deleteNote(owner.id, patient._id, note._id),
    ).rejects.toThrow("respostas ou reposts");
  });

  test("operações internas preservam o vínculo e impedem excluir pacientes com notas", async () => {
    const local = makePatient(other.id);
    await patients.createPatient(local);
    await patients.updatePatient({ ...local, firstName: "Maria" });
    expect((await patients.findPatient(other.id, local._id))?.firstName).toBe(
      "Maria",
    );
    const entry = makeNote(local, 1);
    await notes.createNote(entry);
    await notes.updateNote({ ...entry, content: "Atualizado" });
    expect(
      (await notes.findNote(other.id, local._id, entry._id))?.content,
    ).toBe("Atualizado");
    await expect(patients.deletePatient(other.id, local._id)).rejects.toThrow(
      "possui registros",
    );
    expect(
      (await notes.deleteNote(other.id, local._id, entry._id)).deletedCount,
    ).toBe(1);
    expect(
      (await patients.deletePatient(other.id, local._id)).deletedCount,
    ).toBe(1);
  });
});

describe("Cobrança", () => {
  test("há apenas um checkout pendente por conta e outro usuário não vê o link", async () => {
    const checkout = { id: "bill_1", url: "https://example.org/checkout" };
    const { insertedId } = await checkouts.createCheckout(
      owner.id,
      "produto",
      checkout,
    );
    expect(await billing.getPendingCheckout()).toEqual({
      status: "open",
      url: checkout.url,
    });
    await expect(
      checkouts.createCheckout(owner.id, "outro", {
        ...checkout,
        id: "bill_outro",
      }),
    ).rejects.toMatchObject({ code: 11000 });
    useSession(other.cookie);
    expect(await billing.getPendingCheckout()).toBeNull();
    expect(await checkouts.findCheckout(other.id, insertedId)).toBeNull();
    await checkouts.updateCheckout(owner.id, insertedId, "closed", checkout);
    useSession(owner.cookie);
    expect(await billing.getPendingCheckout()).toBeNull();
    expect(
      (await checkouts.deleteCheckout(owner.id, insertedId)).deletedCount,
    ).toBe(1);
  });

  test("cancelamento mantém o prazo pago e atualização atrasada não reativa a assinatura", async () => {
    const subscription = {
      _id: "subs_1",
      userId: owner.id,
      checkoutId: "bill_2",
      customerId: "cust_1",
      providerStatus: "ACTIVE" as const,
      providerUpdatedAt: new Date("2030-01-01"),
      accessUntil: new Date("2030-02-01"),
    };
    await subscriptions.createSubscription(subscription);
    await subscriptions.updateSubscription({
      ...subscription,
      providerStatus: "CANCELLED",
      providerUpdatedAt: new Date("2030-01-15"),
    });
    expect(
      (await subscriptions.updateSubscription(subscription)).matchedCount,
    ).toBe(0);
    expect(await billing.getSubscription()).toEqual({
      status: "CANCELLED",
      accessUntil: subscription.accessUntil,
    });
    useSession(other.cookie);
    expect(await billing.getSubscription()).toBeNull();
    expect(
      await subscriptions.findSubscription(other.id, subscription._id),
    ).toBeNull();
    expect(
      (await subscriptions.deleteSubscription(other.id, subscription._id))
        .deletedCount,
    ).toBe(0);
    expect(
      (await subscriptions.deleteSubscription(owner.id, subscription._id))
        .deletedCount,
    ).toBe(1);
  });

  test("o mesmo webhook não pode ser registrado duas vezes", async () => {
    const event = {
      _id: "log_1",
      event: "subscription.completed",
      proccesedAt: new Date(),
    };
    await events.createWebhookEvent(event);
    await expect(events.createWebhookEvent(event)).rejects.toMatchObject({
      code: 11000,
    });
    const processed = new Date("2030-01-02");
    await events.updateWebhookEvent({ ...event, proccesedAt: processed });
    expect((await events.findWebhookEvent(event._id))?.proccesedAt).toEqual(
      processed,
    );
    await events.deleteWebhookEvent(event._id);
    expect(await events.findWebhookEvent(event._id)).toBeNull();
  });
});
