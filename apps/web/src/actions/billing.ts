"use server";

import { redirect } from "next/navigation";
import { planSchema } from "@kiga/validation/web/schemas/billing.schema";
import type { Plan } from "@kiga/validation/web/types/billing.types";
import { abacatePay } from "@/lib/abacate-pay";
import { getCurrentUserId } from "@/lib/better-auth/current-user";
import {
  createCheckout,
  findPendingCheckout,
  updateCheckout,
} from "@/repositories/billing/checkouts";
import { findCurrentSubscription } from "@/repositories/billing/subscriptions";

const PRODUCTS = {
  monthly: process.env.ABACATEPAY_PRODUCT_MONTHLY!,
  quarterly: process.env.ABACATEPAY_PRODUCT_QUARTERLY!,
  annually: process.env.ABACATEPAY_PRODUCT_ANNUALLY!,
};

export async function subscribe(plan: Plan) {
  const userId = await getCurrentUserId();
  const productId = PRODUCTS[planSchema.parse(plan)];

  const subscription = await findCurrentSubscription(userId);
  if (subscription?.providerStatus === "ACTIVE")
    throw new Error("Você já tem uma assinatura ativa.");

  const pending = await findPendingCheckout(userId);
  if (pending && pending.status !== "creating") {
    if (pending.productId === productId) redirect(pending.checkout.url);

    // Trocou de plano antes de pagar: o link antigo não pode continuar valendo.
    const { error } = await abacatePay.subscriptions.checkouts.delete(
      pending.checkout.id,
    );
    if (error) throw new Error(error);
    await updateCheckout(userId, pending._id, "closed", pending.checkout);
  }

  const { data, error } = await abacatePay.subscriptions.create({
    items: [{ id: productId, quantity: 1 }],
    completionUrl: `${process.env.BETTER_AUTH_URL}/dashboard`,
  });
  if (!data) throw new Error(`Checkout não criado: ${error}`);

  const { id, url } = data;
  await createCheckout(userId, productId, { id, url });
  redirect(url);
}
