import { ObjectId } from "mongodb";

export type BillingCheckoutsDocument = {
  _id: ObjectId;
  userId: ObjectId;
  productId: string;
  createdAt: Date;
} & (
  | { status: "creating" }
  | {
      status: "open" | "completed" | "closed";
      checkout: { id: string; url: string };
    }
);
