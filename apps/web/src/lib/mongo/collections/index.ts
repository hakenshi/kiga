import { Mongo } from "..";
import { BackupsDocument } from "../models/backups";
import { BillingCheckoutsDocument } from "../models/billing/checkout";
import { BillingSubscritionsDocument } from "../models/billing/subscription";
import { BillingWebhookEventsDocument } from "../models/billing/weebhook-events";
import { NotesDocument } from "../models/notes";
import { PatitentsDocument } from "../models/patients";
import { UserDocument } from "../models/user";
export const usersCollection = Mongo.db.collection<UserDocument>("user");
export const notesCollection = Mongo.db.collection<NotesDocument>("notes");
export const patientsCollection =
  Mongo.db.collection<PatitentsDocument>("patients");
export const billingWebhooksCollection =
  Mongo.db.collection<BillingWebhookEventsDocument>("billing_webhook_events");
export const billingCheckout =
  Mongo.db.collection<BillingCheckoutsDocument>("billing_checkouts");
export const billingSubscriptions =
  Mongo.db.collection<BillingSubscritionsDocument>("billing_subscriptions");
export const backupsCollection =
  Mongo.db.collection<BackupsDocument>("backups");
