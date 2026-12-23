import { expect } from "@playwright/test";
import { newAccount, signUp } from "./account";
import { test } from "./test";

test("criar a conta leva à dashboard", async ({ page }) => {
  await signUp(page, newAccount());
  await expect(page).toHaveURL("/dashboard");
});

test("email já cadastrado mostra o erro", async ({ page, context }) => {
  const account = newAccount();
  await context.request.post("/api/auth/sign-up/email", { data: account });
  await context.clearCookies();
  await signUp(page, account);
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Esse email já está cadastrado")).toBeVisible();
  await expect(page).toHaveURL("/signup");
});

test("campos vazios mostram o que falta, sem sair da página", async ({
  page,
}) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "Criar" }).click();
  await expect(
    page.getByText("O nome precisa ter no mínimo 3 caracteres"),
  ).toBeVisible();
  await expect(page.getByText("Informe um email válido")).toBeVisible();
  await expect(page.getByText("Informe a senha")).toBeVisible();
  await expect(page).toHaveURL("/signup");
});
