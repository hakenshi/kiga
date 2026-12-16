import type { StatisticsPeriod } from "@/stores/statistics-store";
import type { NoteRepository } from ".";

declare global {
  type NoteDateRange = { start: Date; end: Date };
  type ProfileData = ReturnType<typeof NoteRepository.profileData>;
  type ProfileMediaItem = ProfileData["media"][number];

  type CognitivePatternKind = "thought" | "emotion" | "reaction" | "behavior";

  interface PredominantMoodStat {
    moodId: number;
    name: string;
    count: number;
    totalNotes: number;
    percentage: number;
  }

  interface HeatmapDayStat {
    date: Date;
    moodId: number | null;
    moodName: string | null;
  }

  interface RecurringPatternStat {
    key: string;
    kind: CognitivePatternKind;
    label: string;
    icon: string | null;
    count: number;
    percentage: number;
  }

  interface NoteStatistics {
    period: StatisticsPeriod;
    totalNotes: number;
    threadsCount: number;
    streakDays: number;
    predominantMood: PredominantMoodStat | null;
    heatmap: {
      weeksCount: number;
      activeDays: number;
      days: HeatmapDayStat[];
    };
    patterns: RecurringPatternStat[];
  }
}
