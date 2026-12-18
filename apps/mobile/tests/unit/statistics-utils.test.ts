import { beforeEach, describe, expect, test } from "bun:test";
import { buildStatisticsViewModel } from "../../src/lib/statistics-utils";
import { useStatisticsStore } from "../../src/stores/statistics-store";

const surface = {
  emptyFill: "#F4F4F5",
  emptyBorder: "#E4E4E7",
  mutedColor: "#71717A",
};

function makeEmptyDays(count = 105): HeatmapDayStat[] {
  const start = new Date(2026, 7, 3, 0, 0, 0);
  return Array.from({ length: count }, (_, index) => ({
    date: new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + index,
    ),
    moodId: null,
    moodName: null,
  }));
}

beforeEach(() => {
  useStatisticsStore.setState({ period: "30d" });
});

describe("buildStatisticsViewModel e useStatisticsStore", () => {
  test("formata estado vazio corretamente", () => {
    const data: NoteStatistics = {
      period: "30d",
      totalNotes: 0,
      threadsCount: 0,
      streakDays: 0,
      predominantMood: null,
      heatmap: { weeksCount: 15, activeDays: 0, days: makeEmptyDays() },
      patterns: [],
    };

    const view = buildStatisticsViewModel(data, "light", surface);
    expect(view.predominantMood).toMatchObject({
      hasData: false,
      label: "Sem humor",
      percentageLabel: "",
      subtitle: "Sem registros no período",
    });
    expect(view.consistency).toEqual({
      streakLabel: "0 dias",
      subtitle: "Nenhuma reflexão",
    });
    expect(view.heatmap.rows).toHaveLength(7);
    expect(view.heatmap.rows[0]).toHaveLength(15);
    expect(view.heatmap.summaryLabel).toBe("15 semanas · 0 dias");
    expect(view.patterns.items).toEqual([]);
    expect(view.patterns.periodLabel).toBe("30d");
  });

  test("formata KPIs, heatmap e padrões nos modos claro e escuro", () => {
    const days = makeEmptyDays();
    days[0] = { date: days[0]!.date, moodId: 4, moodName: "Bem" };
    days[7] = { date: days[7]!.date, moodId: 5, moodName: "Muito Bem" };

    const data: NoteStatistics = {
      period: "7d",
      totalNotes: 1,
      threadsCount: 1,
      streakDays: 1,
      predominantMood: {
        moodId: 4,
        name: "Bem",
        count: 1,
        totalNotes: 1,
        percentage: 100,
      },
      heatmap: { weeksCount: 15, activeDays: 2, days },
      patterns: [
        {
          key: "thought-1",
          kind: "thought",
          label: "Tudo ou nada",
          icon: null,
          count: 1,
          percentage: 100,
        },
        {
          key: "behavior-2",
          kind: "behavior",
          label: "Caminhar",
          icon: "footprints",
          count: 1,
          percentage: 100,
        },
      ],
    };

    const light = buildStatisticsViewModel(data, "light", surface);
    expect(light.predominantMood).toMatchObject({
      hasData: true,
      label: "Bem",
      percentageLabel: "100%",
      subtitle: "1 de 1 registro",
    });
    expect(light.consistency).toEqual({
      streakLabel: "1 dia",
      subtitle: "1 reflexão",
    });
    expect(light.heatmap.rows[0]?.[0]?.level).toBe(4);
    expect(light.heatmap.rows[0]?.[1]?.level).toBe(5);
    expect(light.patterns.periodLabel).toBe("Top 2 · 7d");
    expect(light.patterns.items[0]?.badgeText).toBe("“Tudo ou nada”");
    expect(light.patterns.items[1]?.badgeText).toBe("Caminhar");

    const dark = buildStatisticsViewModel(data, "dark", {
      emptyFill: "#27272A",
      emptyBorder: "#3F3F46",
      mutedColor: "#A1A1AA",
    });
    expect(dark.predominantMood.badgeBg).not.toBe(
      light.predominantMood.badgeBg,
    );
    expect(dark.patterns.items[0]?.badgeBg).not.toBe(
      light.patterns.items[0]?.badgeBg,
    );
  });

  test("store altera o período selecionado", () => {
    expect(useStatisticsStore.getState().period).toBe("30d");
    useStatisticsStore.getState().setPeriod("90d");
    expect(useStatisticsStore.getState().period).toBe("90d");
  });
});
