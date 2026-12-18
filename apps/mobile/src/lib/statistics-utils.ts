import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Meh, type LucideIcon } from "lucide-react-native";
import type { ThemeVariant } from "@/lib/db/schema";
import {
  HEATMAP_LEGEND_LEVELS,
  HEATMAP_MOOD_COLORS,
  MOOD_DARK_BADGE_STYLES,
  resolveMoodConfig,
  resolveMoodLevel,
  type MoodLevel,
} from "@/lib/mood-utils";

const WEEKDAY_LABELS = ["Seg", "", "Qua", "", "Sex", "", "Dom"] as const;

const PATTERN_STYLES: Record<
  ThemeVariant,
  Record<
    CognitivePatternKind,
    { bg: string; border: string; text: string; bar: string }
  >
> = {
  light: {
    thought: {
      bg: "#EDE9FE",
      border: "#DDD6FE",
      text: "#4C1D95",
      bar: "#6D28D9",
    },
    emotion: {
      bg: "#EFF6FF",
      border: "#DBEAFE",
      text: "#1E3A8A",
      bar: "#2563EB",
    },
    behavior: {
      bg: "#F0FDF4",
      border: "#BBF7D0",
      text: "#166534",
      bar: "#15803D",
    },
    reaction: {
      bg: "#FFFBEB",
      border: "#FEF3C7",
      text: "#92400E",
      bar: "#B45309",
    },
  },
  dark: {
    thought: {
      bg: "#2E1065",
      border: "#4C1D95",
      text: "#DDD6FE",
      bar: "#8B5CF6",
    },
    emotion: {
      bg: "#172554",
      border: "#1E40AF",
      text: "#BFDBFE",
      bar: "#3B82F6",
    },
    behavior: {
      bg: "#052E16",
      border: "#166534",
      text: "#BBF7D0",
      bar: "#22C55E",
    },
    reaction: {
      bg: "#451A03",
      border: "#92400E",
      text: "#FDE68A",
      bar: "#F59E0B",
    },
  },
};

export interface PredominantMoodViewModel {
  hasData: boolean;
  label: string;
  percentageLabel: string;
  subtitle: string;
  Icon: LucideIcon;
  badgeBg: string;
  badgeBorder: string;
  badgeColor: string;
}

export interface ConsistencyViewModel {
  streakLabel: string;
  subtitle: string;
}

export interface HeatmapCellViewModel {
  key: string;
  level: MoodLevel;
  fill: string;
  borderColor?: string;
}

export interface HeatmapLegendItemViewModel {
  level: MoodLevel;
  label: string;
  fill: string;
  borderColor?: string;
}

export interface HeatmapViewModel {
  summaryLabel: string;
  monthLabels: { key: string; label: string }[];
  weekdayLabels: readonly string[];
  rows: HeatmapCellViewModel[][];
  legend: HeatmapLegendItemViewModel[];
}

export interface RecurringPatternViewModel {
  key: string;
  kind: CognitivePatternKind;
  badgeText: string;
  icon: string | null;
  countLabel: string;
  percentageLabel: string;
  progress: number;
  badgeBg: string;
  badgeBorder: string;
  badgeTextColor: string;
  barColor: string;
}

export interface PatternsViewModel {
  periodLabel: string;
  items: RecurringPatternViewModel[];
  emptyMessage: string;
}

export interface StatisticsViewModel {
  predominantMood: PredominantMoodViewModel;
  consistency: ConsistencyViewModel;
  heatmap: HeatmapViewModel;
  patterns: PatternsViewModel;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function buildMonthLabels(
  days: NoteStatistics["heatmap"]["days"],
  weeksCount: number,
) {
  const labels: { key: string; label: string }[] = [];
  let lastMonth = "";

  for (let week = 0; week < weeksCount; week++) {
    const startDay = days[week * 7];
    if (!startDay) continue;
    const raw = format(startDay.date, "MMM", { locale: ptBR }).replace(".", "");
    const label = capitalize(raw);
    if (label !== lastMonth) {
      labels.push({ key: `${week}-${label}`, label });
      lastMonth = label;
    }
  }

  return labels;
}

export function buildStatisticsViewModel(
  data: NoteStatistics,
  variant: ThemeVariant,
  surface: { emptyFill: string; emptyBorder: string; mutedColor: string },
): StatisticsViewModel {
  const moodColors = HEATMAP_MOOD_COLORS[variant];
  const patternPalette = PATTERN_STYLES[variant];

  let predominantMood: PredominantMoodViewModel;
  if (data.predominantMood) {
    const config = resolveMoodConfig({
      moodId: data.predominantMood.moodId,
      mood: {
        id: data.predominantMood.moodId,
        name: data.predominantMood.name,
      },
    });
    const level = resolveMoodLevel({
      moodId: data.predominantMood.moodId,
      name: data.predominantMood.name,
    });
    const darkBadge = level !== 0 ? MOOD_DARK_BADGE_STYLES[level] : null;
    const isDark = variant === "dark" && darkBadge !== null;
    const registroWord =
      data.predominantMood.totalNotes === 1 ? "registro" : "registros";

    predominantMood = {
      hasData: true,
      label: config?.label ?? data.predominantMood.name,
      percentageLabel: `${data.predominantMood.percentage}%`,
      subtitle: `${data.predominantMood.count} de ${data.predominantMood.totalNotes} ${registroWord}`,
      Icon: config?.Icon ?? Meh,
      badgeBg: isDark ? darkBadge.bg : (config?.bg ?? surface.emptyFill),
      badgeBorder: isDark
        ? darkBadge.border
        : (config?.border ?? surface.emptyBorder),
      badgeColor: isDark
        ? darkBadge.color
        : (config?.color ?? surface.mutedColor),
    };
  } else {
    predominantMood = {
      hasData: false,
      label: "Sem humor",
      percentageLabel: "",
      subtitle:
        data.totalNotes === 0
          ? "Sem registros no período"
          : "Nenhum humor marcado",
      Icon: Meh,
      badgeBg: surface.emptyFill,
      badgeBorder: surface.emptyBorder,
      badgeColor: surface.mutedColor,
    };
  }

  const dayWord = data.streakDays === 1 ? "dia" : "dias";
  const threadSubtitle =
    data.threadsCount === 0
      ? "Nenhuma reflexão"
      : `${data.threadsCount} ${data.threadsCount === 1 ? "reflexão" : "reflexões"}`;

  const consistency: ConsistencyViewModel = {
    streakLabel: `${data.streakDays} ${dayWord}`,
    subtitle: threadSubtitle,
  };

  const weeksCount = data.heatmap.weeksCount;
  const rows: HeatmapCellViewModel[][] = Array.from(
    { length: 7 },
    (_, dayOfWeek) =>
      Array.from({ length: weeksCount }, (_, week) => {
        const item = data.heatmap.days[week * 7 + dayOfWeek];
        const level = item
          ? resolveMoodLevel({ moodId: item.moodId, name: item.moodName })
          : 0;

        return {
          key: item ? item.date.toISOString() : `${week}-${dayOfWeek}`,
          level,
          fill: level === 0 ? surface.emptyFill : moodColors[level],
          borderColor: level === 0 ? surface.emptyBorder : undefined,
        };
      }),
  );

  const activeDayWord = data.heatmap.activeDays === 1 ? "dia" : "dias";
  const heatmap: HeatmapViewModel = {
    summaryLabel: `${weeksCount} semanas · ${data.heatmap.activeDays} ${activeDayWord}`,
    monthLabels: buildMonthLabels(data.heatmap.days, weeksCount),
    weekdayLabels: WEEKDAY_LABELS,
    rows,
    legend: HEATMAP_LEGEND_LEVELS.map(({ level, label }) => ({
      level,
      label,
      fill: level === 0 ? surface.emptyFill : moodColors[level],
      borderColor: level === 0 ? surface.emptyBorder : undefined,
    })),
  };

  const patternItems: RecurringPatternViewModel[] = data.patterns.map(
    (pattern) => {
      const colors = patternPalette[pattern.kind];
      return {
        key: pattern.key,
        kind: pattern.kind,
        badgeText:
          pattern.kind === "thought" ? `“${pattern.label}”` : pattern.label,
        icon: pattern.icon,
        countLabel: `${pattern.count}×`,
        percentageLabel: `(${pattern.percentage}%)`,
        progress: pattern.percentage,
        badgeBg: colors.bg,
        badgeBorder: colors.border,
        badgeTextColor: colors.text,
        barColor: colors.bar,
      };
    },
  );

  const patterns: PatternsViewModel = {
    periodLabel:
      patternItems.length > 0
        ? `Top ${patternItems.length} · ${data.period}`
        : data.period,
    items: patternItems,
    emptyMessage:
      "Marque pensamentos, emoções, reações ou ações nas suas notas para acompanhar seus padrões.",
  };

  return {
    predominantMood,
    consistency,
    heatmap,
    patterns,
  };
}
