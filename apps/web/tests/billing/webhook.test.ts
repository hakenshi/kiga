import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import { POST } from "@/app/api/webhooks/abacatepay/route";
import { abacatePay } from "@/lib/abacate-pay";
import { getPendingCheckout, getSubscription } from "@/queries/billing";
import {
  createCheckout,
  findCheckoutByProviderId,
} from "@/repositories/billing/checkouts";
import { findWebhookEvent } from "@/repositories/billing/webhook-events";
import { registerTherapist } from "../helpers/factories";
import { signWebhook } from "../helpers/webhook";

type Provider = Awaited<ReturnType<typeof abacatePay.subscriptions.get>>;

const getProvider = spyOn(abacatePay.subscriptions, "get");

let checkoutId: string;
let subscriptionId: string;

function mockProvider(
  status: "PENDING" | "ACTIVE" | "CANCELLED",
  updatedAt = "2030-01-01T12:00:00Z",
) {
  getProvider.mockResolvedValue({
    data: {
      id: subscriptionId,
      customerId: "cust_1",
      status,
      updatedAt,
      currentPeriodEnd: "2030-02-01",
    },
    error: null,
  } as Provider);
}

function makeEvent(event: string, cancellation = {}) {
  return {
    id: crypto.randomUUID(),
    event,
    data: {
      subscription: {
        id: subscriptionId,
        canceledAt: null,
        cancelPolicy: null,
        ...cancellation,
      },
      checkout: { id: checkoutId, url: "https://pay.example.org" },
    },
  };
}

function send(
  event: unknown,
  { secret = "segredo_de_teste", signedBody = JSON.stringify(event) } = {},
) {
  return POST(
    new Request("http://localhost:3000/api/webhooks/abacatepay", {
      method: "POST",
      headers: signWebhook(signedBody, secret),
      body: JSON.stringify(event),
    }),
  );
}

beforeEach(async () => {
  const { id } = await registerTherapist();
  checkoutId = crypto.randomUUID();
  subscriptionId = crypto.randomUUID();
  await createCheckout(id, "prod_mensal", {
    id: checkoutId,
    url: "https://pay.example.org",
  });
  mockProvider("ACTIVE");
});

afterEach(() => {
  getProvider.mockReset();
});

test("recusa segredo errado e corpo adulterado, sem liberar o acesso", async () => {
  const event = makeEvent("subscription.completed");
  expect((await send(event, { secret: "errado" })).status).toBe(401);
  expect((await send(event, { signedBody: "outro corpo" })).status).toBe(401);
  expect(getProvider).not.toHaveBeenCalled();
  expect(await getSubscription()).toBeNull();
});

test("o pagamento ativa a assinatura e conclui o checkout", async () => {
  const event = makeEvent("subscription.completed");
  expect((await send(event)).status).toBe(200);
  // O período termina à meia-noite de Brasília
  expect(await getSubscription()).toEqual({
    status: "ACTIVE",
    accessUntil: new Date("2030-02-01T03:00:00Z"),
  });
  expect(await getPendingCheckout()).toBeNull();
  expect((await findCheckoutByProviderId(checkoutId))?.status).toBe(
    "completed",
  );
  expect(await findWebhookEvent(event.id)).not.toBeNull();
});

test("o mesmo evento entregue duas vezes só é processado uma", async () => {
  const event = makeEvent("subscription.completed");
  await send(event);
  expect((await send(event)).status).toBe(200);
  expect(getProvider).toHaveBeenCalledTimes(1);
});

test("aceita o formato do `abacatepay listen`, que não manda o id", async () => {
  const { event, data } = makeEvent("subscription.completed");
  expect((await send({ data: { event, data } })).status).toBe(200);
  expect(await getSubscription()).toMatchObject({ status: "ACTIVE" });
});

test("ignora eventos que não são de assinatura", async () => {
  const event = makeEvent("checkout.completed");
  expect((await send(event)).status).toBe(200);
  expect(getProvider).not.toHaveBeenCalled();
  expect(await findWebhookEvent(event.id)).toBeNull();
});

test("não libera o acesso se o AbacatePay não confirmar a assinatura", async () => {
  mockProvider("PENDING");
  await send(makeEvent("subscription.completed"));
  expect(await getSubscription()).toBeNull();
});

test("uma falha não registra o evento, para ele ser entregue de novo", async () => {
  const event = makeEvent("subscription.completed");
  getProvider.mockResolvedValue({
    data: null,
    error: "Fora do ar",
  } as Provider);
  await expect(send(event)).rejects.toThrow("Fora do ar");
  expect(await findWebhookEvent(event.id)).toBeNull();

  mockProvider("ACTIVE");
  expect((await send(event)).status).toBe(200);
  expect(await getSubscription()).toMatchObject({ status: "ACTIVE" });
});

test("recusa um checkout que não foi criado aqui", async () => {
  checkoutId = "desconhecido";
  await expect(send(makeEvent("subscription.completed"))).rejects.toThrow(
    "Checkout desconhecido",
  );
});

test("cancelar no próximo ciclo mantém o período pago", async () => {
  await send(makeEvent("subscription.completed"));
  mockProvider("CANCELLED", "2030-01-10T12:00:00Z");
  await send(
    makeEvent("subscription.cancelled", {
      cancelPolicy: "NEXT_CYCLE",
      canceledAt: "2030-01-10T12:00:00Z",
    }),
  );
  expect(await getSubscription()).toEqual({
    status: "CANCELLED",
    accessUntil: new Date("2030-02-01T03:00:00Z"),
  });
});

test("cancelar na hora encerra o acesso na hora", async () => {
  await send(makeEvent("subscription.completed"));
  mockProvider("CANCELLED", "2030-01-10T12:00:00Z");
  const canceledAt = "2030-01-10T12:00:00Z";
  await send(
    makeEvent("subscription.cancelled", { cancelPolicy: "NOW", canceledAt }),
  );
  expect(await getSubscription()).toEqual({
    status: "CANCELLED",
    accessUntil: new Date(canceledAt),
  });
});

test("uma renovação atrasada não reativa uma assinatura cancelada", async () => {
  await send(makeEvent("subscription.completed"));
  mockProvider("CANCELLED", "2030-01-10T12:00:00Z");
  await send(
    makeEvent("subscription.cancelled", { cancelPolicy: "NEXT_CYCLE" }),
  );
  await send(makeEvent("subscription.renewed"));
  expect(await getSubscription()).toMatchObject({ status: "CANCELLED" });
});
