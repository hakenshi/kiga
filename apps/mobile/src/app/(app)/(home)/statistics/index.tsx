import { ScrollView } from "react-native";
import CognitivePatterns from "@/components/statistics/cognitive-patterns";
import StatisticsHeader from "@/components/statistics/header";
import StatisticsShell from "@/components/statistics";
import StatisticsKpiBand from "@/components/statistics/kpi-band";
import MoodHeatmap from "@/components/statistics/mood-heatmap";
import PeriodSwitcher from "@/components/statistics/period-switcher";
import { Text } from "@/components/ui/text";
import { useNoteStatistics } from "@/queries/notes/hooks";

export default function StatisticsPage() {
  const { period, periods, setPeriod, view } = useNoteStatistics();

  return (
    <StatisticsShell>
      <StatisticsHeader>
        <Text weight="bold" size="lg">
          Estatísticas
        </Text>
        <PeriodSwitcher options={periods} value={period} onChange={setPeriod} />
      </StatisticsHeader>

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <StatisticsKpiBand
          predominantMood={view.predominantMood}
          consistency={view.consistency}
        />
        <MoodHeatmap heatmap={view.heatmap} />
        <CognitivePatterns patterns={view.patterns} />
      </ScrollView>
    </StatisticsShell>
  );
}
