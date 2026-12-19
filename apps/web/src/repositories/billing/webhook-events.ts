import "server-only";

import { billingWebhooksCollection } from "@/lib/mongo/collections";
import type { BillingWebhookEventsDocument } from "@/lib/mongo/models/billing/weebhook-events";

export function createWebhookEvent(event: BillingWebhookEventsDocument) {
  return billingWebhooksCollection.insertOne(event);
}

export function findWebhookEvent(id: string) {
  return billingWebhooksCollection.findOne({ _id: id });
}

export function updateWebhookEvent(event: BillingWebhookEventsDocument) {
  return billingWebhooksCollection.replaceOne({ _id: event._id }, event);
}

export function deleteWebhookEvent(id: string) {
  return billingWebhooksCollection.deleteOne({ _id: id });
}
