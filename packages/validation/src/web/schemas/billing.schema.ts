import { z } from "zod";

export const planSchema = z.enum(["monthly", "quarterly", "annually"]);
