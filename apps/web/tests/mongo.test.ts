import { Mongo } from "@/lib/mongo";
import { test, expect } from "bun:test";

test("test connection mongo connection", async () => {
  const db = new Mongo();
  const connect = await db.testConnection();
  expect(connect).toBe(true);
});
