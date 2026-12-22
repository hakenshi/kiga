import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

const SIGNATURE_KEY =
  "t9dXRhHHo3yDEj5pVDYz0frf7q6bMKyMRmxxCPIPp3RCplBfXRxqlC6ZpiWmOqj4L63qEaeUOtrCI8P0VMUgo6iIga2ri9ogaHFs0WIIywSMg0q7RmBfybe1E5XJcfC4IW3alNqym0tXoAKkzvfEjZxV6bE0oG2zJrNNYmUCKZyV0KZ3JS8Votf9EAWWYdiDkMkpbMdPggfh1EqHlVkMiTady6jOR3hyzGEHrIz2Ret0xHKMbiqkr9HS1JhNHDX9";

function isEqual(received: string, expected: string) {
  const a = Buffer.from(received);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
export function verifyWebhook(request: Request, body: string) {
  const expectedSecret = process.env.ABACATEPAY_WEBHOOK_SECRET;
  if (!expectedSecret) throw new Error("ABACATEPAY_WEBHOOK_SECRET não definido.");

  const secret =
    request.headers.get("x-webhook-secret") ??
    new URL(request.url).searchParams.get("webhookSecret") ??
    "";
  const signature = request.headers.get("x-webhook-signature") ?? "";

  return (
    isEqual(secret, expectedSecret) &&
    isEqual(
      signature,
      createHmac("sha256", SIGNATURE_KEY).update(body).digest("base64"),
    )
  );
}
