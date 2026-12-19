import "server-only";

import { headers } from "next/headers";
import { ObjectId } from "mongodb";
import { auth } from "./index";

export async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new Error("Sessão necessária.");

  const { id, name, email, image } = session.user;
  return { id, name, email, image };
}

export async function getCurrentUserId() {
  const { id } = await getCurrentUser();
  return ObjectId.createFromHexString(id);
}
