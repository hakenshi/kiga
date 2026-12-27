import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import {
  useResolvedThemeVariant,
  useThemeColors,
} from "@/components/theme/theme-provider";
import { resolveMoodConfig } from "@/lib/mood-utils";
import { buildStatisticsViewModel } from "@/lib/statistics-utils";
import { formatNoteDate } from "@/lib/utils";
import { useStatisticsStore } from "@/stores/statistics-store";
import { noteQueries } from "./queries";

const emptyNotes: Note[] = [];
const emptyMedia: ProfileMediaItem[] = [];

const emptyStats = {
  notesCount: 0,
  threadsCount: 0,
  likeCount: 0,
  mediaCount: 0,
};

const emptyProfileData: ProfileData = {
  notes: emptyNotes,
  threads: emptyNotes,
  liked: emptyNotes,
  media: emptyMedia,
};

export function useProfile({ enabled = true }: { enabled?: boolean } = {}) {
  const profile = useInfiniteQuery(noteQueries.profileData(enabled));
  const data = profile.data ?? emptyProfileData;
  const gallery = useMemo(() => {
    const columns: (ProfileMediaItem & { index: number })[][] = [[], []];
    const images = data.media.map((item, index) => {
      columns[index % 2]!.push({ ...item, index });
      return item.url;
    });
    return { columns, images, noteIds: data.media.map((item) => item.noteId) };
  }, [data.media]);

  return {
    notes: data.notes,
    threads: data.threads,
    liked: data.liked,
    gallery,
    loadMore: () => {
      if (enabled && profile.hasNextPage && !profile.isFetching)
        void profile.fetchNextPage();
    },
  };
}

export function useNotes({ enabled = true }: { enabled?: boolean } = {}) {
  const feed = useInfiniteQuery(noteQueries.findAll(enabled));

  return {
    notes: feed.data ?? emptyNotes,
    loadMore: () => {
      if (enabled && feed.hasNextPage && !feed.isFetching)
        void feed.fetchNextPage();
    },
  };
}

export function useNoteStats() {
  const { data = emptyStats } = useQuery(noteQueries.stats());
  return data;
}

export function useNoteStatistics() {
  const period = useStatisticsStore((s) => s.period);
  const periods = useStatisticsStore((s) => s.periods);
  const setPeriod = useStatisticsStore((s) => s.setPeriod);
  const variant = useResolvedThemeVariant();
  const colors = useThemeColors();

  const { data } = useQuery(noteQueries.statistics(period));

  const fallback: NoteStatistics = useMemo(
    () => ({
      period,
      totalNotes: 0,
      threadsCount: 0,
      streakDays: 0,
      predominantMood: null,
      heatmap: { weeksCount: 15, activeDays: 0, days: [] },
      patterns: [],
    }),
    [period],
  );

  const view = useMemo(
    () =>
      buildStatisticsViewModel(data ?? fallback, variant, {
        emptyFill: colors.secondary,
        emptyBorder: colors.border,
        mutedColor: colors.mutedForeground,
      }),
    [
      colors.border,
      colors.mutedForeground,
      colors.secondary,
      data,
      fallback,
      variant,
    ],
  );

  return {
    period,
    periods,
    setPeriod,
    view,
  };
}

export function useNoteSearch(query: string, dateRange?: NoteDateRange) {
  const search = useInfiniteQuery(noteQueries.search(query, dateRange));

  return {
    notes: search.data ?? emptyNotes,
    isSearching: search.isEnabled,
    emptyHint: dateRange
      ? query.trim()
        ? "Tente outro texto ou selecione outro período."
        : "Selecione outro período ou toque em Ver todos."
      : "Tente buscar por outro texto.",
    loadMore: () => {
      if (search.isEnabled && search.hasNextPage && !search.isFetching)
        void search.fetchNextPage();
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
