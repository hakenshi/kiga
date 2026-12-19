import { Mongo } from "./index";
import { billingCheckout, notesCollection } from "./collections/index";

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
}

if (import.meta.main) {
  try {
    await createIndexes();
  } finally {
    await Mongo.db.client.close();
  }
}
