import { expect } from "@playwright/test";
import { newAccount, signIn } from "./account";
import { test } from "./test";

test("entrar leva à dashboard", async ({ page, context }) => {
  const account = newAccount();
  await context.request.post("/api/auth/sign-up/email", { data: account });
  await context.clearCookies();
  await signIn(page, account);
  await expect(page).toHaveURL("/dashboard");
});

test("senha errada mostra o erro e não entra", async ({ page, context }) => {
  const account = newAccount();
  await context.request.post("/api/auth/sign-up/email", { data: account });
  await context.clearCookies();
  await signIn(page, { ...account, password: "outrasenha" });
  await expect(page.getByText("Email ou senha inválidos")).toBeVisible();
  await expect(page).toHaveURL("/signin");
});
