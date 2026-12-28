import { DraggableList } from "@/components/common/draggable-list";
import SettingsShell from "@/components/settings";
import SettingsHeader from "@/components/settings/header";
import SettingsItem from "@/components/settings/list/item";
import ItemDrawer, {
  type ListCategory,
  type ListItem,
} from "@/components/settings/list/item-drawer";
import { useThemeColors } from "@/components/theme/theme-provider";
import { HStack } from "@/components/ui/hstack";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
  TabsTriggerText,
} from "@/components/ui/tabs";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useBehaviors } from "@/queries/behaviors/hooks";
import { behaviorMutations } from "@/queries/behaviors/mutations";
import { behaviorQueries } from "@/queries/behaviors/queries";
import { categoryMutations } from "@/queries/categories/mutations";
import { useEmotions } from "@/queries/emotions/hooks";
import { emotionMutations } from "@/queries/emotions/mutations";
import { emotionQueries } from "@/queries/emotions/queries";
import { useReactions } from "@/queries/reactions/hooks";
import { reactionMutations } from "@/queries/reactions/mutations";
import { reactionQueries } from "@/queries/reactions/queries";
import { useThoughts } from "@/queries/thoughts/hooks";
import { thoughtMutations } from "@/queries/thoughts/mutations";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { ArrowLeftIcon, ArrowUpDown, PencilIcon } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, ScrollView } from "react-native";

type TabState = "emotion" | "thought" | "reaction" | "behavior";

type ListProps = { onSelect: (item: ListItem) => void };

type GroupedListProps = ListProps & {
  reorderingCategories: boolean;
  onSelectCategory: (category: ListCategory) => void;
};

const ROW_HEIGHT = 52;

function ListGroup({
  title,
  items,
  onSelect,
  onEdit,
  onReorder,
  onDragStateChange,
}: ListProps & {
  title: string;
  items: ListItem[];
  onEdit?: () => void;
  onReorder: (ids: number[]) => void;
  onDragStateChange: (dragging: boolean) => void;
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
      <DraggableList
        items={items}
        rowHeight={ROW_HEIGHT}
        onReorder={onReorder}
        onDragStateChange={onDragStateChange}
        renderItem={(item, index, dragHandle) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => onSelect(item)}
            className="flex-1"
          >
            <SettingsItem
              title={item.name ?? ""}
              borderVisible={index !== 0}
              leading={items.length > 1 ? dragHandle : undefined}
            />
          </Pressable>
        )}
      />
    </VStack>
  );
}

function CategoryReorderList({
  categories,
  onReorder,
}: {
  categories: ListCategory[];
  onReorder: (ids: number[]) => void;
}) {
  const [isDragging, setIsDragging] = useState(false);

  return (
    <ScrollView
      className="flex-1 bg-background"
      scrollEnabled={!isDragging}
      showsVerticalScrollIndicator={false}
    >
      <DraggableList
        items={categories}
        rowHeight={ROW_HEIGHT}
        onReorder={onReorder}
        onDragStateChange={setIsDragging}
        renderItem={(category, index, dragHandle) => (
          <SettingsItem
            title={category.name}
            borderVisible={index !== 0}
            leading={categories.length > 1 ? dragHandle : undefined}
          />
        )}
      />
    </ScrollView>
  );
}

function EmotionsFlatList({
  reorderingCategories,
  onSelect,
  onSelectCategory,
}: GroupedListProps) {
  const emotions = useEmotions();
  const { data: uncategorized = [] } = useQuery(emotionQueries.uncategorized());
  const reorderEmotions = useMutation(emotionMutations.reorder());
  const reorderCategories = useMutation(categoryMutations.reorder());
  const [isDragging, setIsDragging] = useState(false);

  if (reorderingCategories) {
    return (
      <CategoryReorderList
        categories={emotions}
        onReorder={(ids) => reorderCategories.mutate(ids)}
      />
    );
  }

  return (
    <FlatList
      className="flex-1"
      data={emotions}
      scrollEnabled={!isDragging}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
            onReorder={(ids) => reorderEmotions.mutate(ids)}
            onDragStateChange={setIsDragging}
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
          onReorder={(ids) => reorderEmotions.mutate(ids)}
          onDragStateChange={setIsDragging}
        />
      )}
    />
  );
}

function ThoughtsFlatList({ onSelect }: ListProps) {
  const thoughts = useThoughts();
  const reorderThoughts = useMutation(thoughtMutations.reorder());
  const [isDragging, setIsDragging] = useState(false);

  if (thoughts.length === 0) {
    return (
      <Text variant="secondary" className="text-center py-10">
        Sua lista está vazia.
      </Text>
    );
  }

  return (
    <ScrollView
      className="flex-1"
      scrollEnabled={!isDragging}
      showsVerticalScrollIndicator={false}
    >
      <DraggableList
        items={thoughts}
        rowHeight={ROW_HEIGHT}
        onReorder={(ids) => reorderThoughts.mutate(ids)}
        onDragStateChange={setIsDragging}
        renderItem={(item, index, dragHandle) => (
          <Pressable
            accessibilityRole="button"
            onPress={() => onSelect(item)}
            className="flex-1"
          >
            <SettingsItem
              title={`“${item.name}”`}
              borderVisible={index !== 0}
              leading={thoughts.length > 1 ? dragHandle : undefined}
            />
          </Pressable>
        )}
      />
    </ScrollView>
  );
}

function ReactionsFlatList({
  reorderingCategories,
  onSelect,
  onSelectCategory,
}: GroupedListProps) {
  const reactions = useReactions();
  const { data: uncategorized = [] } = useQuery(
    reactionQueries.uncategorized(),
  );
  const reorderReactions = useMutation(reactionMutations.reorder());
  const reorderCategories = useMutation(categoryMutations.reorder());
  const [isDragging, setIsDragging] = useState(false);

  if (reorderingCategories) {
    return (
      <CategoryReorderList
        categories={reactions}
        onReorder={(ids) => reorderCategories.mutate(ids)}
      />
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      data={reactions}
      scrollEnabled={!isDragging}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
            onReorder={(ids) => reorderReactions.mutate(ids)}
            onDragStateChange={setIsDragging}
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
          onReorder={(ids) => reorderReactions.mutate(ids)}
          onDragStateChange={setIsDragging}
        />
      )}
    />
  );
}

function BehaviorsFlatList({
  reorderingCategories,
  onSelect,
  onSelectCategory,
}: GroupedListProps) {
  const behaviors = useBehaviors();
  const { data: uncategorized = [] } = useQuery(
    behaviorQueries.uncategorized(),
  );
  const reorderBehaviors = useMutation(behaviorMutations.reorder());
  const reorderCategories = useMutation(categoryMutations.reorder());
  const [isDragging, setIsDragging] = useState(false);

  if (reorderingCategories) {
    return (
      <CategoryReorderList
        categories={behaviors}
        onReorder={(ids) => reorderCategories.mutate(ids)}
      />
    );
  }

  return (
    <FlatList
      className="flex-1 bg-background"
      data={behaviors}
      scrollEnabled={!isDragging}
      keyExtractor={(category) => String(category.id)}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        uncategorized.length > 0 ? (
          <ListGroup
            title="Sem categoria"
            items={uncategorized}
            onSelect={onSelect}
            onReorder={(ids) => reorderBehaviors.mutate(ids)}
            onDragStateChange={setIsDragging}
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
          onReorder={(ids) => reorderBehaviors.mutate(ids)}
          onDragStateChange={setIsDragging}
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
  const [reorderingCategories, setReorderingCategories] = useState(false);

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link href="/settings" asChild>
          <Pressable accessibilityLabel="Voltar às configurações" hitSlop={13}>
            <ArrowLeftIcon size={18} color={colors.foreground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg" className="flex-1">
          Minhas listas
        </Text>
        {tab !== "thought" && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Ordenar categorias"
            onPress={() => setReorderingCategories((prev) => !prev)}
            className={`flex-row items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${
              reorderingCategories ? "bg-primary" : "bg-secondary"
            }`}
          >
            <ArrowUpDown
              size={14}
              color={
                reorderingCategories
                  ? colors.primaryForeground
                  : colors.foreground
              }
            />
            <Text
              size="xs"
              weight="semibold"
              className={
                reorderingCategories
                  ? "text-primary-foreground"
                  : "text-foreground"
              }
            >
              {reorderingCategories ? "Pronto" : "Categorias"}
            </Text>
          </Pressable>
        )}
      </SettingsHeader>
      <Tabs
        value={tab}
        variant="underlined"
        onValueChange={(v) => {
          setSelected(undefined);
          setSelectedCategory(undefined);
          setReorderingCategories(false);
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
          reorderingCategories={reorderingCategories}
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
      {tab === "thought" && <ThoughtsFlatList onSelect={setSelected} />}
      {tab === "reaction" && (
        <ReactionsFlatList
          reorderingCategories={reorderingCategories}
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
      {tab === "behavior" && (
        <BehaviorsFlatList
          reorderingCategories={reorderingCategories}
          onSelect={setSelected}
          onSelectCategory={setSelectedCategory}
        />
      )}
    </SettingsShell>
  );
}
