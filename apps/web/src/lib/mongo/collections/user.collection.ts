import { Mongo } from "..";
import { UserDocument } from "../models/user";
export const usersCollection = Mongo.db.collection<UserDocument>("users");
