import { create } from "zustand";

interface State {
  notesToDelete: Note[];
  isDeleting: boolean;
}
interface Actions {
  startDeleting: (note: Note) => void;
  toggleNoteToDelete: (note: Note) => void;
  clearDeleting: () => void;
}

export const useNoteStore = create<State & Actions>()((set) => ({
  isDeleting: false,
  notesToDelete: [],
  startDeleting: (note) =>
    set((s) => {
      if (s.isDeleting) {
        const exists = s.notesToDelete.some((n) => n.id === note.id);
        return exists ? s : { notesToDelete: [...s.notesToDelete, note] };
      }
      return { isDeleting: true, notesToDelete: [note] };
    }),
  toggleNoteToDelete: (note) =>
    set((s) => {
      if (!s.isDeleting) return s;
      const exists = s.notesToDelete.some((n) => n.id === note.id);
      const notesToDelete = exists
        ? s.notesToDelete.filter((n) => n.id !== note.id)
        : [...s.notesToDelete, note];
      return {
        notesToDelete,
        isDeleting: notesToDelete.length > 0,
      };
    }),
  clearDeleting: () => set({ isDeleting: false, notesToDelete: [] }),
}));
