import "server-only";

import { ObjectId } from "mongodb";
import { billingCheckout } from "@/lib/mongo/collections";
import type { BillingCheckoutsDocument } from "@/lib/mongo/models/billing/checkout";

export function createCheckout(
  userId: ObjectId,
  productId: string,
  checkout: { id: string; url: string },
) {
  return billingCheckout.insertOne({
    _id: new ObjectId(),
    userId,
    productId,
    status: "open",
    checkout,
    createdAt: new Date(),
  });
}

export function findCheckout(userId: ObjectId, id: ObjectId) {
  return billingCheckout.findOne({ _id: id, userId });
}

export function findCheckoutByProviderId(checkoutId: string) {
  return billingCheckout.findOne({ "checkout.id": checkoutId });
}

export function findPendingCheckout(userId: ObjectId) {
  return billingCheckout.findOne({
    userId,
    status: { $in: ["creating", "open"] },
  });
}

export function updateCheckout(
  userId: ObjectId,
  id: ObjectId,
  status: "open" | "completed" | "closed",
  checkout: Exclude<
    BillingCheckoutsDocument,
    { status: "creating" }
  >["checkout"],
) {
  return billingCheckout.updateOne(
    {
      _id: id,
      userId,
      $or: [
        { status: "creating" },
        { status: "open", "checkout.id": checkout.id },
      ],
    },
    { $set: { status, checkout } },
  );
}
export function deleteCheckout(userId: ObjectId, id: ObjectId) {
  return billingCheckout.deleteOne({
    _id: id,
    userId,
    status: { $in: ["creating", "closed"] },
  });
}
