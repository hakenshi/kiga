import { create } from "zustand"

interface State {
  notesToDelete: Note[]
  isDeleting: boolean
}
interface Actions {
  updateNotesToDelete: (note: Note) => void
  updateIsDeleting: (isDeleting: boolean) => void
}

export const useNoteStore = create<State & Actions>()((set) => ({
  isDeleting: false,
  notesToDelete: [],
  updateNotesToDelete: (note) => set((s) => ({ notesToDelete: [...s.notesToDelete, note] })),
  updateIsDeleting: () => set((s) => ({ isDeleting: !s.isDeleting })),
}))
