import { createHmac } from "node:crypto";

/** Chave pública do AbacatePay, a mesma para todas as lojas. */
const SIGNATURE_KEY =
  "t9dXRhHHo3yDEj5pVDYz0frf7q6bMKyMRmxxCPIPp3RCplBfXRxqlC6ZpiWmOqj4L63qEaeUOtrCI8P0VMUgo6iIga2ri9ogaHFs0WIIywSMg0q7RmBfybe1E5XJcfC4IW3alNqym0tXoAKkzvfEjZxV6bE0oG2zJrNNYmUCKZyV0KZ3JS8Votf9EAWWYdiDkMkpbMdPggfh1EqHlVkMiTady6jOR3hyzGEHrIz2Ret0xHKMbiqkr9HS1JhNHDX9";

/** Os cabeçalhos com que o AbacatePay assina um webhook. */
export function signWebhook(body: string, secret = "segredo_de_teste") {
  return {
    "x-webhook-secret": secret,
    "x-webhook-signature": createHmac("sha256", SIGNATURE_KEY)
      .update(body)
      .digest("base64"),
  };
}
