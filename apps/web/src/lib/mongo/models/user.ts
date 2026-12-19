import { auth } from "@/lib/better-auth";
import { ObjectId } from "mongodb";

type AuthUser = typeof auth.$Infer.Session.user;

export interface UserDocument extends Omit<AuthUser, "id"> {
  _id: ObjectId;
}
