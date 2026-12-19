import "server-only";

import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/better-auth";

const name = z.string().trim().min(1);
const registration = z.strictObject({
  name,
  email: z.email(),
  password: z.string().min(1),
  confirmPassword: z.string().min(1),
});
const profile = z
  .strictObject({
    name: name.optional(),
    image: z
      .url({ protocol: /^https?$/ })
      .nullable()
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.image !== undefined);

export async function createAccount(input: z.input<typeof registration>) {
  await auth.api.signUpEmail({
    headers: await headers(),
    body: registration.parse(input),
  });
}

export async function updateAccount(input: z.input<typeof profile>) {
  await auth.api.updateUser({
    headers: await headers(),
    body: profile.parse(input),
  });
}
