import { afterAll, beforeAll, mock } from "bun:test";
import { requestHeaders } from "./helpers/session";

// Nunca herda o DB_URL nem as chaves do AbacatePay da aplicação.
const port = Number(process.env.MONGO_TEST_PORT ?? 27017);
const databaseName = `kiga_test_${crypto.randomUUID()}`;
process.env.DB_URL = `mongodb://127.0.0.1:${port}/${databaseName}?serverSelectionTimeoutMS=3000`;
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = crypto.randomUUID();
process.env.ABACATEPAY_API_KEY = "chave_de_teste";
process.env.ABACATEPAY_WEBHOOK_SECRET = "segredo_de_teste";
process.env.ABACATEPAY_PRODUCT_MONTHLY = "prod_mensal";
process.env.ABACATEPAY_PRODUCT_QUARTERLY = "prod_trimestral";
process.env.ABACATEPAY_PRODUCT_ANNUALLY = "prod_anual";
process.env.S3_ENDPOINT = "http://127.0.0.1:9000";
process.env.S3_REGION = "auto";
process.env.S3_BUCKET = "kiga-backups-test";
process.env.S3_ACCESS_KEY_ID = "test-access-key";
process.env.S3_SECRET_ACCESS_KEY = "test-secret-key";
process.env.BACKUP_ENCRYPTION_KEY = "0".repeat(64);

mock.module("server-only", () => ({}));
mock.module("next/headers", () => ({
  headers: async () => requestHeaders,
  cookies: async () => ({
    set(key: string, value: string) {
      const entries = (requestHeaders.get("cookie") ?? "")
        .split("; ")
        .filter(Boolean);
      const rest = entries.filter((entry) => !entry.startsWith(`${key}=`));
      requestHeaders.set("cookie", [...rest, `${key}=${value}`].join("; "));
    },
  }),
}));

beforeAll(async () => {
  const { Mongo } = await import("@/lib/mongo");
  const { createIndexes } = await import("@/lib/mongo/create-indexes");
  if (Mongo.db.databaseName !== databaseName)
    throw new Error("Banco de testes inesperado.");
  await Mongo.db.client.connect();
  await createIndexes();
});

afterAll(async () => {
  const { Mongo } = await import("@/lib/mongo");
  if (Mongo.db.databaseName !== databaseName)
    throw new Error("Banco de testes inesperado.");
  await Mongo.db.dropDatabase();
  await Mongo.db.client.close();
});
