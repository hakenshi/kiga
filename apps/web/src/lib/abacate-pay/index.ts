import { AbacatePay } from "@abacatepay/sdk/v2";

export const abacatePay = AbacatePay({
  secret: process.env.ABACATEPAY_API_KEY!,
});
