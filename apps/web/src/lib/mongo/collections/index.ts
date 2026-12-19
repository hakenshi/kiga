import { Mongo } from "..";
import { NotesDocument } from "../models/notes";
import { PatitentsDocument } from "../models/patients";
import { UserDocument } from "../models/user";
export const usersCollection = Mongo.db.collection<UserDocument>("user");
export const notesCollection = Mongo.db.collection<NotesDocument>("notes")
export const patientsCollection = Mongo.db.collection<PatitentsDocument>("patients")
