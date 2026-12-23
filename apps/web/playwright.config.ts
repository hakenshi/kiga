import { defineConfig, devices } from "@playwright/test";

const baseURL = "http://localhost:3100";

// O checkout paga de verdade: só pode rodar com a chave de desenvolvimento.
process.loadEnvFile(".env");
if (!process.env.ABACATEPAY_API_KEY?.startsWith("abc_dev"))
  throw new Error(
    "Os testes e2e exigem uma chave de desenvolvimento do AbacatePay.",
  );

export default defineConfig({
  testDir: "./e2e",
  globalTeardown: "./e2e/teardown.ts",
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, locale: "pt-BR", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: {
    // Porta e banco próprios, para não esbarrar no `next dev` nem nos dados dele
    command: "next build && next start --port 3100",
    url: baseURL,
    timeout: 180_000,
    env: {
      E2E: "1",
      DB_URL:
        "mongodb://127.0.0.1:27017/kiga_e2e?serverSelectionTimeoutMS=3000",
      BETTER_AUTH_URL: baseURL,
      BETTER_AUTH_SECRET: "segredo-usado-somente-nos-testes-e2e",
      ABACATEPAY_WEBHOOK_SECRET: "segredo_de_teste",
    },
  },
});
