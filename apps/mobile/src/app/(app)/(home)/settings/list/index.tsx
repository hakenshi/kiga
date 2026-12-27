import SettingsShell from "@/components/settings";
import ItemDrawer, {
  type ListCategory,
  type ListItem,
} from "@/components/settings/list/item-drawer";
import SettingsHeader from "@/components/settings/header";
import SettingsItem from "@/components/settings/list/item";
import { useThemeColors } from "@/components/theme/theme-provider";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
  TabsTriggerText,
} from "@/components/ui/tabs";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useBehaviors } from "@/queries/behaviors/hooks";
import { behaviorQueries } from "@/queries/behaviors/queries";
import { useEmotions } from "@/queries/emotions/hooks";
import { emotionQueries } from "@/queries/emotions/queries";
import { useReactions } from "@/queries/reactions/hooks";
import { reactionQueries } from "@/queries/reactions/queries";
import { useThoughts } from "@/queries/thoughts/hooks";
import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { ArrowLeftIcon, PencilIcon } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable } from "react-native";

type TabState = "emotion" | "thought" | "reaction" | "behavior";

type ListProps = { onSelect: (item: ListItem) => void };

type GroupedListProps = ListProps & {
  onSelectCategory: (category: ListCategory) => void;
};

function ListGroup({
  title,
  items,
  onSelect,
  onEdit,
}: ListProps & {
  title: string;
  items: ListItem[];
  onEdit?: () => void;
}) {
  const colors = useThemeColors();

  return (
    <VStack className="bg-card">
      <HStack className="bg-secondary px-4 py-2.5 items-center justify-between">
        <Text weight="semibold" size="sm" variant="secondary">
          {title}
        </Text>
        {onEdit && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Renomear ${title}`}
            hitSlop={12}
            onPress={onEdit}
          >
            <PencilIcon size={14} color={colors.mutedForeground} />
          </Pressable>
        )}
      </HStack>
      {items.map((item, index) => (
        <Pressable
          key={item.id}
          accessibilityRole="button"
          onPress={() => onSelect(item)}
        >
          <SettingsItem title={item.name ?? ""} borderVisible={index !== 0} />
        </Pressable>
      ))}
    </VStack>
  );
}

function EmotionsFlatList({ onSelect, onSelectCategory }: GroupedListProps) {
  const emotions = useEmotions();
  const { data: uncategorized = [] } = useQuery(emotionQueries.uncategorized());

  return (
    <FlatList
      className="flex-1"
      data={emotions}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
          />
        ) : null
      }
      ListEmptyComponent={
        uncategorized.length === 0 ? (
          <Text variant="secondary" className="text-center py-10">
            Sua lista está vazia.
          </Text>
        ) : null
      }
      renderItem={({ item: category }) => (
        <ListGroup
          title={category.name}
          items={category.emotions}
          onSelect={onSelect}
          onEdit={
            category.userId !== null
              ? () => onSelectCategory(category)
              : undefined
          }
        />
      )}
    />
  );
}

function ThoughtsFlatList({ onSelect }: ListProps) {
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
        <Pressable accessibilityRole="button" onPress={() => onSelect(item)}>
          <SettingsItem title={`“${item.name}”`} borderVisible={index !== 0} />
        </Pressable>
      )}
    />
  );
}

function ReactionsFlatList({ onSelect, onSelectCategory }: GroupedListProps) {
  const reactions = useReactions();
  const { data: uncategorized = [] } = useQuery(
    reactionQueries.uncategorized(),
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={reactions}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
          />
        ) : null
      }
      ListEmptyComponent={
        uncategorized.length === 0 ? (
          <Text variant="secondary" className="text-center py-10">
            Sua lista está vazia.
          </Text>
        ) : null
      }
      renderItem={({ item: category }) => (
        <ListGroup
          title={category.name}
          items={category.reactions}
          onSelect={onSelect}
          onEdit={
            category.userId !== null
              ? () => onSelectCategory(category)
              : undefined
          }
        />
      )}
    />
  );
}

function BehaviorsFlatList({ onSelect, onSelectCategory }: GroupedListProps) {
  const behaviors = useBehaviors();
  const { data: uncategorized = [] } = useQuery(
    behaviorQueries.uncategorized(),
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      data={behaviors}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
          />
        ) : null
      }
      ListEmptyComponent={
        uncategorized.length === 0 ? (
          <Text variant="secondary" className="text-center py-10">
            Sua lista está vazia.
          </Text>
        ) : null
      }
      renderItem={({ item: category }) => (
        <ListGroup
          title={category.name}
          items={category.behaviors}
          onSelect={onSelect}
          onEdit={
            category.userId !== null
              ? () => onSelectCategory(category)
              : undefined
          }
        />
      )}
    />
  );
}

export default function ListPage() {
  const colors = useThemeColors();

  const [tab, setTab] = useState<TabState>("emotion");
  const [selected, setSelected] = useState<ListItem>();
  const [selectedCategory, setSelectedCategory] = useState<ListCategory>();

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
      <Tabs
        value={tab}
        variant="underlined"
        onValueChange={(v) => {
          setSelected(undefined);
          setSelectedCategory(undefined);
          setTab(v as TabState);
        }}
      >
        <TabsList scrollable className="bg-card border-b border-border">
          <TabsTrigger value="emotion" className="px-3">
            <TabsTriggerText className="text-[13px]">Emoções</TabsTriggerText>
          </TabsTrigger>
          <TabsTrigger value="thought" className="px-3">
            <TabsTriggerText className="text-[13px]">
              Pensamentos
            </TabsTriggerText>
          </TabsTrigger>
          <TabsTrigger value="reaction" className="px-3">
            <TabsTriggerText className="text-[13px]">Reações</TabsTriggerText>
          </TabsTrigger>
          <TabsTrigger value="behavior" className="px-3">
            <TabsTriggerText className="text-[13px]">
              Comportamentos
            </TabsTriggerText>
          </TabsTrigger>
          <TabsIndicator />
        </TabsList>
      </Tabs>
      <ItemDrawer
        key={`${tab}-${selected?.id ?? "new"}-${selectedCategory?.id ?? "new"}`}
        type={tab}
        selected={selected}
        selectedCategory={selectedCategory}
        onClose={() => {
          setSelected(undefined);
          setSelectedCategory(undefined);
        }}
      />

      {tab === "emotion" && (
        <EmotionsFlatList
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
      {tab === "thought" && <ThoughtsFlatList onSelect={setSelected} />}
      {tab === "reaction" && (
        <ReactionsFlatList
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
      {tab === "behavior" && (
        <BehaviorsFlatList
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
    </SettingsShell>
  );
}
