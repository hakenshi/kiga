import { expect, test, type Page } from "@playwright/test";
import { MongoClient } from "mongodb";
import { signWebhook } from "../tests/helpers/webhook";
import { cancelSubscription, findSubscription } from "./abacate-pay";
import { newAccount } from "./account";

const mongo = new MongoClient("mongodb://127.0.0.1:27017/kiga_e2e");

test.beforeEach(async ({ context }) => {
  await context.request.post("/api/auth/sign-up/email", { data: newAccount() });
});

test.afterAll(() => mongo.close());

async function openCheckout(page: Page, plan: string) {
  await page.goto("/e2e/checkout");
  await page.getByRole("button", { name: plan }).click();
  await page.waitForURL("https://app.abacatepay.com/pay/**");
  await expect(page.getByText("Modo simulação").first()).toBeVisible();
  return page.url().split("/pay/")[1];
}

test("cada plano abre o checkout com o preço certo", async ({ page }) => {
  for (const [plan, price] of [
    ["Mensal", "R$ 50,00"],
    ["Trimestral", "R$ 119,99"],
    ["Anual", "R$ 449,99"],
  ]) {
    await openCheckout(page, plan);
    await expect.soft(page.getByText(price).first(), plan).toBeVisible();
  }
});

test("pagar volta para a dashboard, e o webhook ativa a assinatura", async ({
  page,
  request,
}) => {
  test.setTimeout(60_000);
  const checkoutId = await openCheckout(page, "Mensal");

  for (const [step, next] of [
    ["Dados Pessoais", "Continuar"],
    ["Endereço", "Continuar"],
    ["Forma de pagamento", "Simular Pagamento"],
  ]) {
    await expect(page.getByRole("heading", { name: step })).toBeVisible();
    await page
      .getByRole("button", { name: "Preencher com dados fictícios" })
      .click();
    await page.getByRole("button", { name: next }).click();
  }
  await page.waitForURL("/dashboard", { timeout: 20_000 });

  const subscription = await findSubscription(checkoutId);
  if (!subscription) throw new Error("O AbacatePay não criou a assinatura.");
  try {
    // O AbacatePay não alcança o localhost: o teste entrega o evento no lugar dele
    const body = JSON.stringify({
      id: crypto.randomUUID(),
      event: "subscription.completed",
      data: {
        subscription: {
          id: subscription.id,
          canceledAt: null,
          cancelPolicy: null,
        },
        checkout: {
          id: checkoutId,
          url: `https://app.abacatepay.com/pay/${checkoutId}`,
        },
      },
    });
    const response = await request.post("/api/webhooks/abacatepay", {
      headers: { ...signWebhook(body), "content-type": "application/json" },
      data: body,
    });
    expect(response.status()).toBe(200);

    const db = mongo.db();
    expect(
      await db
        .collection<{ _id: string }>("billing_subscriptions")
        .findOne({ _id: subscription.id }),
    ).toMatchObject({ checkoutId, providerStatus: "ACTIVE" });
    expect(
      await db
        .collection("billing_checkouts")
        .findOne({ "checkout.id": checkoutId }),
    ).toMatchObject({ status: "completed" });
  } finally {
    await cancelSubscription(subscription.id);
  }
});
