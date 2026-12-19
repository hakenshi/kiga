import "server-only";

import type { ObjectId } from "mongodb";
import { billingSubscriptions } from "@/lib/mongo/collections";
import type { BillingSubscritionsDocument } from "@/lib/mongo/models/billing/subscription";

export function createSubscription(subscription: BillingSubscritionsDocument) {
  return billingSubscriptions.insertOne(subscription);
}

export function findSubscription(userId: ObjectId, id: string) {
  return billingSubscriptions.findOne({ _id: id, userId });
}

export function findCurrentSubscription(userId: ObjectId) {
  return billingSubscriptions.findOne(
    { userId },
    { sort: { accessUntil: -1, providerUpdatedAt: -1 } },
  );
}

export function updateSubscription(subscription: BillingSubscritionsDocument) {
  const { _id, userId, checkoutId, customerId, providerUpdatedAt } =
    subscription;
  return billingSubscriptions.replaceOne(
    {
      _id,
      userId,
      checkoutId,
      customerId,
      providerUpdatedAt: { $lte: providerUpdatedAt },
    },
    subscription,
  );
}

export function deleteSubscription(userId: ObjectId, id: string) {
  return billingSubscriptions.deleteOne({ _id: id, userId });
}
