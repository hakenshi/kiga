import { Mongo } from "./index";
import {
  backupsCollection,
  billingCheckout,
  notesCollection,
  patientsCollection,
} from "./collections/index";

export async function createIndexes() {
  await notesCollection.createIndex(
    { patientId: 1, externalNoteId: 1 },
    { unique: true, name: "unique_patient_external_note" },
  );

  await billingCheckout.createIndexes([
    {
      key: { "checkout.id": 1 },
      name: "unique_provider_checkout",
      unique: true,
      partialFilterExpression: { "checkout.id": { $type: "string" } },
    },
    {
      key: { userId: 1 },
      name: "unique_open_checkout_per_user",
      unique: true,
      partialFilterExpression: { status: { $in: ["creating", "open"] } },
    },
  ]);

  await patientsCollection.createIndex(
    { userName: 1 },
    {
      unique: true,
      name: "unique_patient_username",
      partialFilterExpression: { userName: { $type: "string" } },
    },
  );

  await backupsCollection.createIndex(
    { patientId: 1, createdAt: -1 },
    { name: "backups_by_patient_created_at" },
  );
}

if (import.meta.main) {
  try {
    await createIndexes();
  } finally {
    await Mongo.db.client.close();
  }
}
