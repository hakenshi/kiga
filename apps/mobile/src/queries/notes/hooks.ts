import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { resolveMoodConfig } from "@/lib/mood-utils";
import { formatNoteDate } from "@/lib/utils";
import type { NoteDateRange } from "@/repositories/note-repository";
import { noteQueries } from "./queries";

const emptyNotes: Note[] = [];
const emptyStats = {
  notesCount: 0,
  threadsCount: 0,
  likeCount: 0,
  mediaCount: 0,
};

export function useNotes({ enabled = true }: { enabled?: boolean } = {}) {
  const feed = useInfiniteQuery(noteQueries.findAll(enabled));

  return {
    notes: feed.data ?? emptyNotes,
    loadMore: () => {
      if (enabled && feed.hasNextPage && !feed.isFetching) void feed.fetchNextPage();
    },
  };
}

export function useNoteStats() {
  const { data = emptyStats } = useQuery(noteQueries.stats());
  return data;
}

export function useNoteSearch(query: string, dateRange?: NoteDateRange) {
  const search = useInfiniteQuery(noteQueries.search(query, dateRange));

  return {
    notes: search.data ?? emptyNotes,
    isSearching: search.isEnabled,
    loadMore: () => {
      if (search.isEnabled && search.hasNextPage && !search.isFetching) void search.fetchNextPage();
    },
  };
}

export function useViewedNote(noteId: string | number) {
  const { data: note = null } = useQuery(noteQueries.findOne(noteId));
  return {
    note,
    formattedDate: note ? formatNoteDate(note.date) : "",
    mood: note ? resolveMoodConfig(note) : null,
  };
}
