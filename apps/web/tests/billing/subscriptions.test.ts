import { beforeAll, beforeEach, expect, test } from "bun:test";
import { getSubscription } from "@/queries/billing";
import {
  createSubscription,
  deleteSubscription,
  findSubscription,
  updateSubscription,
} from "@/repositories/billing/subscriptions";
import { registerTherapist, type Therapist } from "../helpers/factories";
import { useSession } from "../helpers/session";

let owner: Therapist;
let other: Therapist;

beforeAll(async () => {
  owner = await registerTherapist();
  other = await registerTherapist();
});

beforeEach(() => useSession(owner.cookie));

test("o cancelamento mantém o prazo pago, e uma atualização atrasada não reativa", async () => {
  const subscription = {
    _id: crypto.randomUUID(),
    userId: owner.id,
    checkoutId: "bill_1",
    customerId: "cust_1",
    providerStatus: "ACTIVE" as const,
    providerUpdatedAt: new Date("2030-01-01"),
    accessUntil: new Date("2030-02-01"),
  };
  await createSubscription(subscription);
  await updateSubscription({
    ...subscription,
    providerStatus: "CANCELLED",
    providerUpdatedAt: new Date("2030-01-15"),
  });
  expect((await updateSubscription(subscription)).matchedCount).toBe(0);
  expect(await getSubscription()).toEqual({
    status: "CANCELLED",
    accessUntil: subscription.accessUntil,
  });

  useSession(other.cookie);
  expect(await getSubscription()).toBeNull();
  expect(await findSubscription(other.id, subscription._id)).toBeNull();
  expect(
    (await deleteSubscription(other.id, subscription._id)).deletedCount,
  ).toBe(0);
  expect(
    (await deleteSubscription(owner.id, subscription._id)).deletedCount,
  ).toBe(1);
});

test("sem sessão, bloqueia a consulta", async () => {
  useSession("");
  await expect(getSubscription()).rejects.toThrow("Sessão necessária");
});
