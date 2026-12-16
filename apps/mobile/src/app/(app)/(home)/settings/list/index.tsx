import SettingsShell from "@/components/settings";
import SettingsHeader from "@/components/settings/header";
import SettingsItem from "@/components/settings/list/item";
import { useThemeColors } from "@/components/theme-provider";
import { Tabs, TabsIndicator, TabsList, TabsTrigger, TabsTriggerText } from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useEmotions } from "@/queries/emotions/hooks";
import { emotionQueries } from "@/queries/emotions/queries";
import { useReactions } from "@/queries/reactions/hooks";
import { reactionQueries } from "@/queries/reactions/queries";
import { useThoughts } from "@/queries/thoughts/hooks";
import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { ArrowLeftIcon } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable } from "react-native";

type TabState = "emotion" | "thought" | "reaction";

function ListGroup({ title, items }: { title: string; items: { id: number; name: string }[] }) {
  return (
    <VStack className="bg-card">
      <Text weight="semibold" size="sm" variant="secondary" className="bg-secondary px-4 py-2.5">
        {title}
      </Text>
      {items.map((item, index) => (
        <SettingsItem key={item.id} title={item.name} borderVisible={index !== 0} />
      ))}
    </VStack>
  );
}

function EmotionsFlatList() {
  const emotions = useEmotions();
  const { data: uncategorized = [] } = useQuery(emotionQueries.uncategorized());

  return (
    <FlatList
      className="flex-1"
      data={emotions}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={uncategorized.length > 0 ? <ListGroup title="Sem categoria" items={uncategorized} /> : null}
      ListEmptyComponent={uncategorized.length === 0 ? (
        <Text variant="secondary" className="text-center py-10">
          Sua lista está vazia.
        </Text>
      ) : null}
      renderItem={({ item: category }) => (
        <ListGroup title={category.name} items={category.emotions} />
      )}
    />
  );
}

function ThoughtsFlatList() {
  const thoughts = useThoughts();

  return (
    <FlatList
      className="flex-1"
      data={thoughts}
      keyExtractor={(thought) => String(thought.id)}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <Text variant="secondary" className="text-center py-10">
          Sua lista está vazia.
        </Text>
      }
      renderItem={({ item, index }) => (
        <SettingsItem title={`“${item.name}”`} borderVisible={index !== 0} />
      )}
    />
  );
}

function ReactionsFlatList() {
  const reactions = useReactions();
  const { data: uncategorized = [] } = useQuery(reactionQueries.uncategorized());

  return (
    <FlatList
      className="flex-1 bg-background"
      data={reactions}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={uncategorized.length > 0 ? <ListGroup title="Sem categoria" items={uncategorized} /> : null}
      ListEmptyComponent={uncategorized.length === 0 ? (
        <Text variant="secondary" className="text-center py-10">
          Sua lista está vazia.
        </Text>
      ) : null}
      renderItem={({ item: category }) => (
        <ListGroup title={category.name} items={category.reactions} />
      )}
    />
  );
}

export default function ListPage() {
  const colors = useThemeColors()

  const [tab, setTab] = useState<TabState>("emotion")

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link href="/(app)/(home)/settings" asChild>
          <Pressable accessibilityLabel="Voltar às configurações" hitSlop={13}>
            <ArrowLeftIcon size={18} color={colors.foreground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Minhas listas
        </Text>
      </SettingsHeader>
      <Tabs value={tab} variant="underlined" onValueChange={v => setTab(v as TabState)}>
        <TabsList className="bg-card border-b border-border">
          <TabsTrigger value="emotion" className="px-1">
            <TabsTriggerText className="text-[13px]">Emoções</TabsTriggerText>
          </TabsTrigger>
          <TabsTrigger value="thought" className="px-1">
            <TabsTriggerText className="text-[13px]">Pensamentos</TabsTriggerText>
          </TabsTrigger>
          <TabsTrigger value="reaction" className="px-1">
            <TabsTriggerText className="text-[13px]">Reações</TabsTriggerText>
          </TabsTrigger>
          <TabsIndicator />
        </TabsList>
      </Tabs>

      {tab === "emotion" && <EmotionsFlatList />}
      {tab === "thought" && <ThoughtsFlatList />}
      {tab === "reaction" && <ReactionsFlatList />}
    </SettingsShell>
  )
}
