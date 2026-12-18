import "server-only";

import { betterAuth } from "better-auth";
import { createAuthClient } from "better-auth/client";
import { nextCookies } from "better-auth/next-js";
import { Mongo } from "../mongo";
import { mongodbAdapter } from "@better-auth/mongo-adapter";

export const auth = betterAuth({
  advanced: {
    database: {
      joins: true,
    },
  },
  database: mongodbAdapter(Mongo.db),
  plugins: [nextCookies()],
  emailAndPassword: {
    enabled: true,
  },
});

export const authClient = createAuthClient();
