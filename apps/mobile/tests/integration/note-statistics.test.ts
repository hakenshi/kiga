import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  MutationObserver,
  QueryObserver,
  type QueryClient,
} from "@tanstack/react-query";
import {
  behaviors,
  emotions,
  moods,
  reactions,
  thoughts,
} from "../../src/lib/db/schema";
import { createQueryClient } from "../../src/lib/query-client";
import { noteKeys } from "../../src/queries/notes/keys";
import { noteMutations } from "../../src/queries/notes/mutations";
import { noteQueries } from "../../src/queries/notes/queries";
import { NoteRepository } from "../../src/repositories/note-repository";
import { useAuthStore } from "../../src/stores/auth-store";
import { resetDatabase, testDb } from "../helpers/database";
import { seedUsers } from "../helpers/seed";

let owner: User;
let other: User;
let client: QueryClient;
let moodIds: {
  muitoMal: number;
  mal: number;
  neutro: number;
  bem: number;
  muitoBem: number;
};
let catalogIds: {
  thought: number;
  emotion: number;
  reaction: number;
  behavior: number;
  extraThought: number;
};

const NOW = new Date(2026, 10, 15, 14, 0, 0);

function daysAgo(days: number, hour = 12) {
  return new Date(
    NOW.getFullYear(),
    NOW.getMonth(),
    NOW.getDate() - days,
    hour,
    0,
    0,
  );
}

beforeEach(() => {
  resetDatabase();
  const seeded = seedUsers();
  owner = seeded.owner;
  other = seeded.other;
  client = createQueryClient();
  useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });

  const insertedMoods = testDb
    .insert(moods)
    .values([
      {
        name: "Muito Mal",
        label: "Muito Mal",
        icon: "angry",
        color: "#B91C1C",
        border: "#FECACA",
      },
      {
        name: "Mal",
        label: "Mal",
        icon: "frown",
        color: "#C2410C",
        border: "#FED7AA",
      },
      {
        name: "Neutro",
        label: "Neutro",
        icon: "meh",
        color: "#52525B",
        border: "#E4E4E7",
      },
      {
        name: "Bem",
        label: "Bem",
        icon: "smile",
        color: "#15803D",
        border: "#BBF7D0",
      },
      {
        name: "Muito Bem",
        label: "Muito Bem",
        icon: "laugh",
        color: "#047857",
        border: "#A7F3D0",
      },
    ])
    .returning()
    .all();

  moodIds = {
    muitoMal: insertedMoods[0]!.id,
    mal: insertedMoods[1]!.id,
    neutro: insertedMoods[2]!.id,
    bem: insertedMoods[3]!.id,
    muitoBem: insertedMoods[4]!.id,
  };

  const thought = testDb
    .insert(thoughts)
    .values({ name: "Tudo ou nada" })
    .returning()
    .get();
  const extraThought = testDb
    .insert(thoughts)
    .values({ name: "Catastrofização" })
    .returning()
    .get();
  const emotion = testDb
    .insert(emotions)
    .values({ name: "Ansiedade antecipatória" })
    .returning()
    .get();
  const reaction = testDb
    .insert(reactions)
    .values({ name: "Tensão nos ombros" })
    .returning()
    .get();
  const behavior = testDb
    .insert(behaviors)
    .values({ content: "Respiração", icon: "footprints" })
    .returning()
    .get();

  catalogIds = {
    thought: thought.id,
    extraThought: extraThought.id,
    emotion: emotion.id,
    reaction: reaction.id,
    behavior: behavior.id,
  };
});

afterEach(() => {
  client.clear();
  useAuthStore.getState().logout();
});

describe("NoteRepository.statistics", () => {
  test("retorna estatísticas vazias coerentes quando não há registros", () => {
    const stats = NoteRepository.statistics("30d", NOW);

    expect(stats.period).toBe("30d");
    expect(stats.totalNotes).toBe(0);
    expect(stats.threadsCount).toBe(0);
    expect(stats.streakDays).toBe(0);
    expect(stats.predominantMood).toBeNull();
    expect(stats.heatmap.weeksCount).toBe(15);
    expect(stats.heatmap.activeDays).toBe(0);
    expect(stats.heatmap.days).toHaveLength(105);
    expect(stats.patterns).toEqual([]);
  });

  test("calcula humor predominante, constância, threads e top 4 padrões respeitando o período", () => {
    const n1 = NoteRepository.create({
      content: "Hoje",
      date: daysAgo(0),
      moodId: moodIds.bem,
      noteThoughts: [catalogIds.thought],
      noteEmotions: [catalogIds.emotion],
      noteReactions: [catalogIds.reaction],
      noteBehaviors: [catalogIds.behavior],
    });
    NoteRepository.create({
      content: "Ontem",
      date: daysAgo(1),
      moodId: moodIds.bem,
      noteThoughts: [catalogIds.thought],
      noteEmotions: [catalogIds.emotion],
      noteBehaviors: [catalogIds.behavior],
    });
    NoteRepository.create({
      content: "Anteontem",
      date: daysAgo(2),
      moodId: moodIds.mal,
      noteThoughts: [catalogIds.thought],
      noteEmotions: [catalogIds.emotion],
    });
    NoteRepository.create({
      content: "Há 15 dias",
      date: daysAgo(15),
      moodId: moodIds.muitoBem,
      noteThoughts: [catalogIds.extraThought],
    });
    NoteRepository.reply(n1.id, { content: "Reflexão", date: daysAgo(0, 13) });

    const stats7d = NoteRepository.statistics("7d", NOW);
    expect(stats7d.totalNotes).toBe(3);
    expect(stats7d.threadsCount).toBe(1);
    expect(stats7d.streakDays).toBe(3);
    expect(stats7d.predominantMood).toEqual({
      moodId: moodIds.bem,
      name: "Bem",
      count: 2,
      totalNotes: 3,
      percentage: 67,
    });
    expect(stats7d.patterns).toHaveLength(4);
    expect(stats7d.patterns[0]).toMatchObject({
      kind: "emotion",
      label: "Ansiedade antecipatória",
      count: 3,
      percentage: 100,
    });
    expect(stats7d.patterns[1]).toMatchObject({
      kind: "thought",
      label: "Tudo ou nada",
      count: 3,
      percentage: 100,
    });
    expect(stats7d.patterns[2]).toMatchObject({
      kind: "behavior",
      label: "Respiração",
      count: 2,
      percentage: 67,
    });
    expect(stats7d.patterns[3]).toMatchObject({
      kind: "reaction",
      label: "Tensão nos ombros",
      count: 1,
      percentage: 33,
    });

    const stats30d = NoteRepository.statistics("30d", NOW);
    expect(stats30d.totalNotes).toBe(4);
    expect(stats30d.predominantMood).toMatchObject({
      name: "Bem",
      count: 2,
      totalNotes: 4,
      percentage: 50,
    });
    expect(stats30d.heatmap.activeDays).toBe(4);
  });

  test("preserva constância ancorada em ontem e resolve desempate no heatmap pelo registro mais recente do dia", () => {
    NoteRepository.create({
      content: "Manhã",
      date: daysAgo(1, 9),
      moodId: moodIds.mal,
    });
    NoteRepository.create({
      content: "Noite",
      date: daysAgo(1, 20),
      moodId: moodIds.muitoBem,
    });
    NoteRepository.create({
      content: "2 dias atrás",
      date: daysAgo(2, 10),
      moodId: moodIds.bem,
    });

    const stats = NoteRepository.statistics("30d", NOW);
    expect(stats.streakDays).toBe(2);

    const yesterdayKey = daysAgo(1).toDateString();
    const yesterdayCell = stats.heatmap.days.find(
      (d) => d.date.toDateString() === yesterdayKey,
    );
    expect(yesterdayCell).toMatchObject({
      moodId: moodIds.muitoBem,
      moodName: "Muito Bem",
    });
  });

  test("ignora notas excluídas logicamente e isola estatísticas entre contas", () => {
    const deleted = NoteRepository.create({
      content: "Excluída",
      date: daysAgo(0),
      moodId: moodIds.muitoMal,
      noteThoughts: [catalogIds.thought],
    });
    NoteRepository.delete(deleted.id);

    useAuthStore.getState().setUser({ user: other, isAuthenticated: true });
    NoteRepository.create({
      content: "Outra conta",
      date: daysAgo(0),
      moodId: moodIds.muitoBem,
      noteEmotions: [catalogIds.emotion],
    });

    useAuthStore.getState().setUser({ user: owner, isAuthenticated: true });
    const stats = NoteRepository.statistics("30d", NOW);
    expect(stats.totalNotes).toBe(0);
    expect(stats.predominantMood).toBeNull();
    expect(stats.heatmap.activeDays).toBe(0);
    expect(stats.patterns).toEqual([]);
  });

  test("query de estatísticas carrega no primeiro snapshot e invalida ao criar uma nota", async () => {
    const observer = new QueryObserver(client, noteQueries.statistics("30d"));
    const unsubscribe = observer.subscribe(() => {});

    expect(observer.getCurrentResult().data?.totalNotes).toBe(0);
    expect(noteKeys.statistics(owner.id, "7d")).not.toEqual(
      noteKeys.statistics(owner.id, "30d"),
    );

    await new MutationObserver(client, noteMutations.create()).mutate({
      noteType: "note",
      content: "Nota nova",
      moodId: moodIds.bem,
      noteThoughts: [catalogIds.thought],
    });

    expect(observer.getCurrentResult().data?.totalNotes).toBe(1);
    expect(observer.getCurrentResult().data?.predominantMood?.name).toBe("Bem");
    unsubscribe();
  });
});
