import type { z } from "zod";
import type { planSchema } from "../schemas/billing.schema";

export type Plan = z.infer<typeof planSchema>;
