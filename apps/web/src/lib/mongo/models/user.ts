import { auth } from "@/lib/better-auth";
import { ObjectId } from "mongodb";
import { PatitentsDocument } from "./patients";

type AuthUser = typeof auth.$Infer.Session.user;

export interface UserDocument extends Omit<AuthUser, "id"> {
  _id: ObjectId;
  patients: PatitentsDocument[]
}
