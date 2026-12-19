import { mock } from "bun:test";

// Never inherit the application's DB_URL or cookies.
const port = Number(process.env.MONGO_TEST_PORT ?? 27017);
export const databaseName = `kiga_test_${crypto.randomUUID()}`;
process.env.DB_URL = `mongodb://127.0.0.1:${port}/${databaseName}?serverSelectionTimeoutMS=3000`;
process.env.BETTER_AUTH_URL = "http://localhost:3000";
process.env.BETTER_AUTH_SECRET = crypto.randomUUID();

mock.module("server-only", () => ({}));

const request = new Headers({ origin: process.env.BETTER_AUTH_URL });

export function useSession(cookie: string) {
  if (cookie) request.set("cookie", cookie);
  else request.delete("cookie");
}

export function sessionCookie() {
  return request.get("cookie") ?? "";
}

mock.module("next/headers", () => ({
  headers: async () => request,
  cookies: async () => ({
    set(key: string, value: string) {
      const entries = sessionCookie().split("; ").filter(Boolean);
      const rest = entries.filter((entry) => !entry.startsWith(`${key}=`));
      useSession([...rest, `${key}=${value}`].join("; "));
    },
  }),
}));
