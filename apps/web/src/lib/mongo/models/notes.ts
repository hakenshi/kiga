import { ObjectId } from "mongodb";

export const noteTypeEnum = ["note", "reply", "repost"] as const;
export type NoteType =
  | { type: "note" }
  | { type: "reply"; parentNoteId: ObjectId }
  | { type: "repost"; parentNoteId: ObjectId };
export type NotesDocument = {
  _id: ObjectId;
  externalNoteId: number;
  patientId: ObjectId;
  userId: ObjectId;
  mood: {
    name: string;
    icon: string;
    color: string;
  };
  content: string;
  behavior?: {
    content: string;
    color: string;
    icon: string;
    category: string;
  };
  reactions?: {
    category: string;
    name: string;
    color: string;
    icon: string;
  }[];

  emotions?: {
    category: string;
    color: string;
    name: string;
    icon: string;
  }[];
  thoughts?: {
    name: string;
    color: string;
    icon: string;
  }[];
  images?: {
    _id: ObjectId;
    imageurl: string;
  };
  cretedAt: Date;
} & NoteType;
