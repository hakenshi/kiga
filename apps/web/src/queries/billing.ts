import "server-only";

import { getCurrentUserId } from "@/lib/better-auth/current-user";
import { findPendingCheckout } from "@/repositories/billing/checkouts";
import { findCurrentSubscription } from "@/repositories/billing/subscriptions";

export async function getPendingCheckout() {
  const checkout = await findPendingCheckout(await getCurrentUserId());
  if (!checkout) return null;
  if (checkout.status === "creating") return { status: checkout.status };
  return { status: checkout.status, url: checkout.checkout.url };
}
export async function getSubscription() {
  const subscription = await findCurrentSubscription(await getCurrentUserId());
  if (!subscription) return null;
  const { providerStatus, accessUntil } = subscription;
  return { status: providerStatus, accessUntil };
}


