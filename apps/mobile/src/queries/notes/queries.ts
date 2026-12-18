import {
  infiniteQueryOptions,
  queryOptions,
  type InfiniteData,
} from "@tanstack/react-query";
import { readInitialData } from "@/lib/query-client";
import { AuthRepository } from "@/repositories/auth-repository";
import { NoteRepository } from "@/repositories/note-repository";
import type { StatisticsPeriod } from "@/stores/statistics-store";
import { noteKeys } from "./keys";

const NOTE_PAGE_SIZE = 20;
const flattenNotePages = ({ pages }: InfiniteData<Note[], number>) =>
  pages.flat();
const flattenProfilePages = ({
  pages,
}: InfiniteData<ProfileData, number>): ProfileData => ({
  notes: pages.flatMap((page) => page.notes),
  threads: pages.flatMap((page) => page.threads),
  liked: pages.flatMap((page) => page.liked),
  media: pages.flatMap((page) => page.media),
});

export const noteQueries = {
  findAll: (enabled = true) => {
    const { id: userId } = AuthRepository.getSession();
    return infiniteQueryOptions({
      queryKey: noteKeys.findAll(userId),
      enabled,
      queryFn: ({ pageParam }) =>
        NoteRepository.findAll({ limit: NOTE_PAGE_SIZE, offset: pageParam }),
      initialPageParam: 0,
      initialData: enabled
        ? () =>
            readInitialData(() => ({
              pages: [
                NoteRepository.findAll({ limit: NOTE_PAGE_SIZE, offset: 0 }),
              ],
              pageParams: [0],
            }))
        : undefined,
      getNextPageParam: (lastPage, _pages, lastPageParam) =>
        lastPage.length === NOTE_PAGE_SIZE
          ? lastPageParam + NOTE_PAGE_SIZE
          : undefined,
      select: flattenNotePages,
    });
  },
  stats: () => {
    const { id: userId } = AuthRepository.getSession();
    const read = () => NoteRepository.stats();
    return queryOptions({
      queryKey: noteKeys.stats(userId),
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
  statistics: (period: StatisticsPeriod) => {
    const { id: userId } = AuthRepository.getSession();
    const read = () => NoteRepository.statistics(period);
    return queryOptions({
      queryKey: noteKeys.statistics(userId, period),
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
  profileData: (enabled = true) => {
    const { id: userId } = AuthRepository.getSession();
    const read = (offset: number) =>
      NoteRepository.profileData({ limit: NOTE_PAGE_SIZE, offset });
    return infiniteQueryOptions({
      queryKey: noteKeys.profileData(userId),
      enabled,
      queryFn: ({ pageParam }) => read(pageParam),
      initialPageParam: 0,
      initialData: enabled
        ? () =>
            readInitialData(() => ({
              pages: [read(0)],
              pageParams: [0],
            }))
        : undefined,
      getNextPageParam: (lastPage, _pages, lastPageParam) =>
        lastPage.notes.length === NOTE_PAGE_SIZE ||
        lastPage.threads.length === NOTE_PAGE_SIZE ||
        lastPage.liked.length === NOTE_PAGE_SIZE ||
        lastPage.media.length === NOTE_PAGE_SIZE
          ? lastPageParam + NOTE_PAGE_SIZE
          : undefined,
      select: flattenProfilePages,
    });
  },
  search: (query: string, dateRange?: NoteDateRange) => {
    const { id: userId } = AuthRepository.getSession();
    const text = query.trim();
    const enabled = text !== "" || dateRange !== undefined;
    const limit = text ? undefined : NOTE_PAGE_SIZE;
    const read = (offset: number) =>
      NoteRepository.search(text, dateRange, { limit, offset });

    return infiniteQueryOptions({
      queryKey: noteKeys.search(userId, text, dateRange),
      enabled,
      queryFn: ({ pageParam }) => read(pageParam),
      initialPageParam: 0,
      initialData: enabled
        ? () => readInitialData(() => ({ pages: [read(0)], pageParams: [0] }))
        : undefined,
      getNextPageParam: (lastPage, _pages, lastPageParam) =>
        limit && lastPage.length === limit ? lastPageParam + limit : undefined,
      select: flattenNotePages,
    });
  },
  findOne: (noteId: string | number) => {
    const { id: userId } = AuthRepository.getSession();
    const id = Number(noteId);
    const valid = Number.isInteger(id) && id > 0;
    const read = () => (valid ? (NoteRepository.findOne(id) ?? null) : null);
    return queryOptions({
      queryKey: noteKeys.findOne(userId, id),
      enabled: valid,
      queryFn: read,
      initialData: () => readInitialData(read),
    });
  },
};
