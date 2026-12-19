export type NoteType = (
  | { type: "note" }
  | { type: "reply"; parentNoteId: ObjectId }
  | { type: "repost"; parentNoteId: ObjectId }
)
} & NoteType
