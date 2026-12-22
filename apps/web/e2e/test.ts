import { test as base } from "@playwright/test";

/** Um IP por teste: em produção, o Better Auth limita as tentativas de login e cadastro por IP. */
export const test = base.extend({
  extraHTTPHeaders: async ({}, use) => {
    const [a, b, c] = crypto.getRandomValues(new Uint8Array(3));
    await use({ "x-forwarded-for": `10.${a}.${b}.${c}` });
  },
});
