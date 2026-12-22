import { AbacatePay } from "@abacatepay/sdk/v2";
import { env } from "@/lib/env";

export const abacatePay = AbacatePay({
  secret: env.ABACATEPAY_API_KEY,
});
