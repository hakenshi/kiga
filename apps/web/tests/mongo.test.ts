import { afterAll, expect, test } from "bun:test";
import { Mongo } from "@/lib/mongo";

// O testConnection fecha a conexão que os outros arquivos também usam.
afterAll(async () => {
  await Mongo.db.client.connect();
});

test("a conexão responde ao ping no banco de testes", async () => {
  expect(await new Mongo().testConnection()).toBe(true);
});
