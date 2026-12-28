import { toggleSelectedId } from "@/lib/utils";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useAuthStore } from "./auth-store";
import {
  mergeNoteDraft,
  noteDraftStorage,
  reorderDraftImages,
  type NoteDraftState,
} from "./note-draft";

const TTL_MS = 15 * 60_000;
const initialNote: NoteUpdate = { content: "", noteType: "repost" };

export const useRepostNoteCacheStore = create<NoteDraftState>()(
  persist(
    (set, get) => ({
      note: { ...initialNote },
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
      clear: () =>
        set({ note: { ...initialNote }, userId: null, expiresAt: 0 }),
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
      name: "repostNoteDraft",
      storage: noteDraftStorage,
      partialize: ({ note, userId, expiresAt }) => ({
        note,
        userId,
        expiresAt,
      }),
      merge: mergeNoteDraft,
    },
  ),
);
