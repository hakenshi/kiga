import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import type { Plan } from "@kiga/validation/web/types/billing.types";
import { subscribe } from "@/actions/billing";
import { abacatePay } from "@/lib/abacate-pay";
import { getPendingCheckout } from "@/queries/billing";
import { findPendingCheckout } from "@/repositories/billing/checkouts";
import { createSubscription } from "@/repositories/billing/subscriptions";
import { registerTherapist, type Therapist } from "../helpers/factories";
import { useSession } from "../helpers/session";

type Created = Awaited<ReturnType<typeof abacatePay.subscriptions.create>>;
type Deleted = Awaited<
  ReturnType<typeof abacatePay.subscriptions.checkouts.delete>
>;

const create = spyOn(abacatePay.subscriptions, "create");
const remove = spyOn(abacatePay.subscriptions.checkouts, "delete");

let therapist: Therapist;

beforeEach(async () => {
  therapist = await registerTherapist();
  create.mockImplementation(async () => {
    const id = crypto.randomUUID();
    return {
      data: { id, url: `https://pay.example.org/${id}` },
      error: null,
    } as Created;
  });
  remove.mockResolvedValue({ data: {}, error: null } as Deleted);
});

afterEach(() => {
  create.mockReset();
  remove.mockReset();
});

/** O `redirect` do Next interrompe a action com um erro que carrega o destino. */
async function redirectOf(plan: Plan) {
  const error = await subscribe(plan).then(
    () => new Error("Não redirecionou."),
    (reason) => reason,
  );
  if (!error.digest?.startsWith("NEXT_REDIRECT")) throw error;
  return error.digest.split(";")[2];
}

test.each([
  ["monthly", "prod_mensal"],
  ["quarterly", "prod_trimestral"],
  ["annually", "prod_anual"],
] as const)(
  "o plano %s cobra o produto certo e leva ao checkout",
  async (plan, productId) => {
    const url = await redirectOf(plan);
    expect(create).toHaveBeenCalledWith({
      items: [{ id: productId, quantity: 1 }],
      completionUrl: "http://localhost:3000/dashboard",
    });
    expect(await getPendingCheckout()).toEqual({ status: "open", url });
  },
);

test("pedir o mesmo plano de novo reaproveita o checkout aberto", async () => {
  const url = await redirectOf("monthly");
  expect(await redirectOf("monthly")).toBe(url);
  expect(create).toHaveBeenCalledTimes(1);
});

test("trocar de plano cancela o link antigo e abre outro", async () => {
  await redirectOf("monthly");
  const previous = await findPendingCheckout(therapist.id);
  if (previous?.status !== "open") throw new Error("Checkout não aberto.");

  const url = await redirectOf("annually");
  expect(remove).toHaveBeenCalledWith(previous.checkout.id);
  expect(await findPendingCheckout(therapist.id)).toMatchObject({
    productId: "prod_anual",
    checkout: { url },
  });
});

test("se o link antigo não puder ser cancelado, ele continua valendo", async () => {
  const url = await redirectOf("monthly");
  remove.mockResolvedValue({ data: null, error: "Indisponível" } as Deleted);
  await expect(subscribe("annually")).rejects.toThrow("Indisponível");
  expect(create).toHaveBeenCalledTimes(1);
  expect(await getPendingCheckout()).toEqual({ status: "open", url });
});

test("quem já tem assinatura ativa não abre outro checkout", async () => {
  await createSubscription({
    _id: crypto.randomUUID(),
    userId: therapist.id,
    checkoutId: "bill_1",
    customerId: "cust_1",
    providerStatus: "ACTIVE",
    providerUpdatedAt: new Date(),
    accessUntil: new Date("2099-01-01"),
  });
  await expect(subscribe("monthly")).rejects.toThrow(
    "Você já tem uma assinatura ativa.",
  );
  expect(create).not.toHaveBeenCalled();
});

test("se o AbacatePay recusar, nenhum checkout é salvo", async () => {
  create.mockResolvedValue({
    data: null,
    error: "Produto inválido",
  } as Created);
  await expect(subscribe("monthly")).rejects.toThrow(
    "Checkout não criado: Produto inválido",
  );
  expect(await getPendingCheckout()).toBeNull();
});

test("recusa plano desconhecido e quem não tem sessão, sem chamar o AbacatePay", async () => {
  await expect(subscribe("vitalicio" as Plan)).rejects.toThrow();
  useSession("");
  await expect(subscribe("monthly")).rejects.toThrow("Sessão necessária");
  expect(create).not.toHaveBeenCalled();
});
