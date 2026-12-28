import { noteUpdateSchema } from "@/lib/db/zod/schemas/note/index.schema";
import { countWords } from "@/lib/utils";
import Storage from "expo-sqlite/kv-store";
import { createJSONStorage, type StateStorage } from "zustand/middleware";
import { z } from "zod";

export type NoteResource =
  "noteThoughts" | "noteEmotions" | "noteReactions" | "noteBehaviors";

export interface NoteDraftState {
  note: NoteUpdate;
  userId: number | null;
  expiresAt: number;
  update: (data: NoteUpdate | ((note: NoteUpdate) => NoteUpdate)) => void;
  clear: () => void;
  revalidate: () => boolean;
  toggleMood: (moodId: number) => void;
  toggleResource: (resource: NoteResource, id: number) => void;
  removeResources: (resource: NoteResource, ids: number[]) => void;
  addImages: (uris: string[]) => void;
  removeImage: (uri: string) => void;
  replaceImage: (uri: string, replacement: string) => void;
  reorderImages: (from: number, to: number) => void;
}

export const persistedDraftSchema = z.object({
  note: noteUpdateSchema,
  userId: z.number().nullable(),
  expiresAt: z.number(),
});

const syncDraftStorage: StateStorage = {
  getItem: (key) => Storage.getItemSync(key),
  setItem: (key, value) => {
    Storage.setItemSync(key, value);
  },
  removeItem: (key) => {
    Storage.removeItemSync(key);
  },
};

export const noteDraftStorage = createJSONStorage(() => syncDraftStorage, {
  reviver: (key, value) =>
    key === "date" && typeof value === "string" ? new Date(value) : value,
});

export function mergeNoteDraft<T extends NoteDraftState>(
  persisted: unknown,
  current: T,
): T {
  const result = persistedDraftSchema.safeParse(persisted);
  if (!result.success || result.data.expiresAt <= Date.now()) return current;
  return { ...current, ...result.data };
}

export function selectDraftWordCount(
  state: Pick<NoteDraftState, "note">,
): number {
  return countWords(state.note.content ?? "");
}

export function selectDraftImageCount(
  state: Pick<NoteDraftState, "note">,
): number {
  return state.note.noteImages?.length ?? 0;
}

export function getDraftImages(uris: string[]): Pick<NoteImage, "imageUrl">[] {
  return uris.map((imageUrl) => ({ imageUrl }));
}

export function reorderDraftImages(
  images: string[],
  from: number,
  to: number,
): string[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= images.length ||
    to >= images.length
  ) {
    return images;
  }
  const next = [...images];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}
