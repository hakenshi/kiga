import { create } from "zustand";

export type StatisticsPeriod = "7d" | "30d" | "90d";

export interface StatisticsPeriodOption {
  value: StatisticsPeriod;
  label: string;
}

export const STATISTICS_PERIOD_OPTIONS: readonly StatisticsPeriodOption[] = [
  { value: "7d", label: "7d" },
  { value: "30d", label: "30d" },
  { value: "90d", label: "90d" },
];

interface StatisticsState {
  period: StatisticsPeriod;
  periods: readonly StatisticsPeriodOption[];
}

interface StatisticsActions {
  setPeriod: (period: StatisticsPeriod) => void;
}

export const useStatisticsStore = create<StatisticsState & StatisticsActions>()(
  (set) => ({
    period: "30d",
    periods: STATISTICS_PERIOD_OPTIONS,
    setPeriod: (period) => set({ period }),
  }),
);
