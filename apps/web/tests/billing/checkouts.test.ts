import { beforeAll, beforeEach, expect, test } from "bun:test";
import { getPendingCheckout } from "@/queries/billing";
import {
  createCheckout,
  deleteCheckout,
  findCheckout,
  updateCheckout,
} from "@/repositories/billing/checkouts";
import { registerTherapist, type Therapist } from "../helpers/factories";
import { useSession } from "../helpers/session";

let owner: Therapist;
let other: Therapist;

beforeAll(async () => {
  owner = await registerTherapist();
  other = await registerTherapist();
});

beforeEach(() => useSession(owner.cookie));

test("há apenas um checkout pendente por conta, e outra conta não vê o link", async () => {
  const checkout = {
    id: crypto.randomUUID(),
    url: "https://example.org/checkout",
  };
  const { insertedId } = await createCheckout(owner.id, "produto", checkout);
  expect(await getPendingCheckout()).toEqual({
    status: "open",
    url: checkout.url,
  });
  await expect(
    createCheckout(owner.id, "outro", { ...checkout, id: crypto.randomUUID() }),
  ).rejects.toMatchObject({ code: 11000 });

  useSession(other.cookie);
  expect(await getPendingCheckout()).toBeNull();
  expect(await findCheckout(other.id, insertedId)).toBeNull();

  await updateCheckout(owner.id, insertedId, "closed", checkout);
  useSession(owner.cookie);
  expect(await getPendingCheckout()).toBeNull();
  expect((await deleteCheckout(owner.id, insertedId)).deletedCount).toBe(1);
});

test("sem sessão, bloqueia a consulta", async () => {
  useSession("");
  await expect(getPendingCheckout()).rejects.toThrow("Sessão necessária");
});
