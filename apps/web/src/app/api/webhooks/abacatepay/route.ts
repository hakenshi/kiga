import { createHash } from "node:crypto";
import { abacatePay } from "@/lib/abacate-pay";
import { verifyWebhook } from "@/lib/abacate-pay/verify-webhook";
import {
  findCheckoutByProviderId,
  updateCheckout,
} from "@/repositories/billing/checkouts";
import {
  createSubscription,
  findSubscription,
  updateSubscription,
} from "@/repositories/billing/subscriptions";
import {
  createWebhookEvent,
  findWebhookEvent,
} from "@/repositories/billing/webhook-events";

interface SubscriptionEvent {
  id: string;
  event: string;
  data: {
    subscription: {
      id: string;
      canceledAt: string | null;
      cancelPolicy: "NOW" | "NEXT_CYCLE" | null;
    };
    checkout: { id: string; url: string };
  };
}

const HANDLED_EVENTS = [
  "subscription.completed",
  "subscription.trial_started",
  "subscription.renewed",
  "subscription.cancelled",
];

/** O `abacatepay listen` embrulha o evento em outro `data` e não manda o `id`. */
function parseEvent(body: string): SubscriptionEvent {
  const received = JSON.parse(body);
  if (received.id) return received;
  const id = `cli_${createHash("sha256").update(body).digest("hex")}`;
  return { ...received.data, id };
}

async function syncSubscription({ event, data }: SubscriptionEvent) {
  const { data: provider, error } = await abacatePay.subscriptions.get({
    id: data.subscription.id,
  });
  if (!provider) throw new Error(`Assinatura não consultada: ${error}`);

  // Evento atrasado de uma assinatura já cancelada: quem define o prazo é o evento de cancelamento.
  const cancelled = event === "subscription.cancelled";
  if (!cancelled && `${provider.status}` !== "ACTIVE") return;

  const { id: checkoutId, url } = data.checkout;
  const checkout = await findCheckoutByProviderId(checkoutId);
  if (!checkout) throw new Error(`Checkout desconhecido: ${checkoutId}`);

  const { userId } = checkout;
  const current = await findSubscription(userId, provider.id);

  // `currentPeriodEnd` é só o dia, no horário de Brasília.
  const paidUntil = provider.currentPeriodEnd
    ? new Date(`${provider.currentPeriodEnd}T00:00:00-03:00`)
    : current?.accessUntil;
  const { cancelPolicy, canceledAt } = data.subscription;

  const subscription = {
    _id: provider.id,
    userId,
    checkoutId,
    customerId: provider.customerId,
    providerStatus: cancelled ? ("CANCELLED" as const) : ("ACTIVE" as const),
    providerUpdatedAt: new Date(provider.updatedAt),
    accessUntil:
      cancelPolicy === "NOW" && canceledAt ? new Date(canceledAt) : paidUntil,
  };

  if (current) await updateSubscription(subscription);
  else await createSubscription(subscription);

  await updateCheckout(userId, checkout._id, "completed", {
    id: checkoutId,
    url,
  });
}

/** Um erro aqui vira 500, e a AbacatePay manda o evento de novo mais tarde. */
export async function POST(request: Request) {
  const body = await request.text();
  if (!verifyWebhook(request, body)) return new Response(null, { status: 401 });

  const event = parseEvent(body);
  if (
    !HANDLED_EVENTS.includes(event.event) ||
    (await findWebhookEvent(event.id))
  )
    return new Response(null, { status: 200 });

  await syncSubscription(event);
  await createWebhookEvent({
    _id: event.id,
    event: event.event,
    proccesedAt: new Date(),
  });

  return new Response(null, { status: 200 });
}
