import { toggleSelectedId } from "@/lib/utils";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./auth-store";
import {
  noteDraftStorage,
  persistedDraftSchema,
  reorderDraftImages,
  type NoteDraftState,
} from "./note-draft";
import { z } from "zod";

interface EditNoteDraftState extends NoteDraftState {
  noteId: number | null;
  load: (note: Note) => void;
}

const TTL_MS = 15 * 60_000;
const initialNote: NoteUpdate = { content: "" };
const editDraftSchema = persistedDraftSchema.extend({
  noteId: z.number().nullable(),
});

function toEditNoteDraft(note: Note): NoteUpdate {
  return {
    content: note.content,
    behaviorReport: note.behaviorReport,
    noteType: note.noteType,
    moodId: note.moodId,
    date: note.date,
    liked: note.liked,
    fixed: note.fixed,
    noteBehaviors: note.noteBehaviors.map(({ behavior }) => behavior.id),
    noteEmotions: note.noteEmotions.map(({ emotion }) => emotion.id),
    noteImages: note.noteImages.map(({ imageUrl }) => imageUrl),
    noteReactions: note.noteReactions.map(({ reaction }) => reaction.id),
    noteThoughts: note.noteThoughts.map(({ thought }) => thought.id),
  };
}

export const useEditNoteCacheStore = create<EditNoteDraftState>()(
  persist(
    (set, get) => ({
      note: { ...initialNote },
      noteId: null,
      userId: null,
      expiresAt: 0,
      update: (data) => {
        get().revalidate();
        set((state) => ({
          note: {
            ...state.note,
            ...(typeof data === "function" ? data(state.note) : data),
          },
          userId: useAuthStore.getState().user?.id ?? null,
          expiresAt: Date.now() + TTL_MS,
        }));
      },
      load: (note) => {
        if (get().revalidate() && get().noteId === note.id) return;
        set({
          noteId: note.id,
          userId: note.userId,
          note: toEditNoteDraft(note),
          expiresAt: Date.now() + TTL_MS,
        });
      },
      clear: () =>
        set({
          note: { ...initialNote },
          noteId: null,
          userId: null,
          expiresAt: 0,
        }),
      revalidate: () => {
        const { expiresAt, userId } = get();
        if (expiresAt === 0) return false;
        if (
          expiresAt <= Date.now() ||
          userId !== useAuthStore.getState().user?.id
        ) {
          get().clear();
          return false;
        }
        return true;
      },
      toggleMood: (moodId) =>
        get().update((note) => ({
          moodId: note.moodId === moodId ? null : moodId,
        })),
      toggleResource: (resource, id) =>
        get().update((note) => ({
          [resource]: toggleSelectedId(note[resource] ?? [], id),
        })),
      removeResources: (resource, ids) =>
        get().update((note) => ({
          [resource]: (note[resource] ?? []).filter((id) => !ids.includes(id)),
        })),
      addImages: (uris) =>
        get().update((note) => ({
          noteImages: [...(note.noteImages ?? []), ...uris],
        })),
      removeImage: (uri) =>
        get().update((note) => ({
          noteImages: (note.noteImages ?? []).filter((image) => image !== uri),
        })),
      replaceImage: (uri, replacement) =>
        get().update((note) => ({
          noteImages: (note.noteImages ?? []).map((image) =>
            image === uri ? replacement : image,
          ),
        })),
      reorderImages: (from, to) =>
        get().update((note) => ({
          noteImages: reorderDraftImages(note.noteImages ?? [], from, to),
        })),
    }),
    {
      name: "editNoteDraft",
      storage: noteDraftStorage,
      partialize: ({ note, noteId, userId, expiresAt }) => ({
        note,
        noteId,
        userId,
        expiresAt,
      }),
      merge: (persisted, current) => {
        const result = editDraftSchema.safeParse(persisted);
        if (!result.success || result.data.expiresAt <= Date.now())
          return current;
        return { ...current, ...result.data };
      },
    },
  ),
);

export function useEditNoteDraft(source: Note) {
  const draft = useEditNoteCacheStore();
  const prepare = () => draft.load(source);
  const edit =
    <Args extends unknown[]>(action: (...args: Args) => void) =>
    (...args: Args) => {
      prepare();
      action(...args);
    };

  return {
    note: draft.noteId === source.id ? draft.note : toEditNoteDraft(source),
    prepare,
    update: edit(draft.update),
    toggleMood: edit(draft.toggleMood),
    toggleResource: edit(draft.toggleResource),
    removeResources: edit(draft.removeResources),
    addImages: edit(draft.addImages),
    removeImage: edit(draft.removeImage),
    replaceImage: edit(draft.replaceImage),
    reorderImages: edit(draft.reorderImages),
  };
}
