import type { Page } from "@playwright/test";

export function newAccount() {
  return {
    name: "Ana Teste",
    email: `${crypto.randomUUID()}@example.org`,
    password: "senha12345",
  };
}

type Account = ReturnType<typeof newAccount>;

export async function signUp(page: Page, { name, email, password }: Account) {
  await page.goto("/signup");
  await page.getByPlaceholder("Seu nome").fill(name);
  await page.getByPlaceholder("seuemail@exemplo.com").fill(email);
  await page.getByPlaceholder("••••").fill(password);
  await page.getByRole("button", { name: "Criar" }).click();
}

export async function signIn(
  page: Page,
  { email, password }: Omit<Account, "name">,
) {
  await page.goto("/signin");
  await page.getByPlaceholder("seuemail@exemplo.com").fill(email);
  await page.getByPlaceholder("••••").fill(password);
  await page.getByRole("button", { name: "Entrar" }).click();
}
