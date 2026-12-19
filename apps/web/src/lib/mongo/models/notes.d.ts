import { ObjectId } from "mongodb";


export const noteTypeEnum = ["note", "reply", "repost"] as const;
export type NoteType = (typeof noteTypeEnum)[number];

interface NotesDocument {
  _id: ObjectId
  patientId: ObjectId
  mood: {
    name: string
    icon: string
    color: string
  } 
  type: NoteType
  content: string
  behavior?: {
    content: string
    color:string
    icon: string
    category: string
  }
  reactions?: {
    category
    name: string
    color: string
    icon: string
  }[]

  emotions?: {
    category: string
    color: string
    name: string
    icon: string
  }[]
  thoughts?: {
    name: string
    color: string
    icon: string
}[]
  images?: {
    _id: ObjectId
    imageurl: string
  }
}
