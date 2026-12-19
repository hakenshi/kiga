import { afterAll, beforeAll, expect, test } from "bun:test";
import { databaseName } from "./setup";
import { Mongo } from "@/lib/mongo";

beforeAll(async () => {
  expect(Mongo.db.databaseName).toBe(databaseName);
  await Mongo.db.client.connect();
});

afterAll(async () => {
  await Mongo.db.client.close();
});

test("a conexão responde ao ping no banco de testes", async () => {
  expect(await new Mongo().testConnection()).toBe(true);
});
