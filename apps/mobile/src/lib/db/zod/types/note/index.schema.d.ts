import type { z } from "zod/v4";
import type {
  noteInsertSchema,
  noteUpdateSchema,
} from "@/lib/db/zod/schemas/note/index.schema";
import type { NoteRepository } from "@/repositories/note-repository";

declare global {
  type Note = ReturnType<typeof NoteRepository.findAll>[number];
  type NoteReply = Note["thread"][number]["reply"];
  type NoteInsert = z.infer<typeof noteInsertSchema>;
  type NoteUpdate = z.infer<typeof noteUpdateSchema>;
}
