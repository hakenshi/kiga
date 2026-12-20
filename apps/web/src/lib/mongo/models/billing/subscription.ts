import { ObjectId } from "mongodb";

type ProviderStatus = "PENDING" | "ACTIVE" | "CANCELLED";
export interface BillingSubscritionsDocument {
  _id: string;
  userId: ObjectId;

  checkoutId: string;
  customerId: string;
  providerStatus: ProviderStatus;
  providerUpdatedAt: Date;
  accessUntil?: Date;
}
