import { Link } from "expo-router";
import { ArrowLeftIcon } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";
import SettingsShell from "@/components/settings";
import FaqArticleItem from "@/components/settings/faq/faq-article-item";
import FaqSearchBar from "@/components/settings/faq/faq-search-bar";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import faqContent from "@/lib/data/settings-faq.json";
import { useFaqStore } from "@/stores/faq-store";

export default function FaqPage() {
  const colors = useThemeColors();
  const query = useFaqStore((s) => s.query);
  const isSearching = useFaqStore((s) => s.isSearching);
  const expandedId = useFaqStore((s) => s.expandedId);
  const categoryTabs = useFaqStore((s) => s.categoryTabs);
  const categories = useFaqStore((s) => s.categories);
  const resultLabel = useFaqStore((s) => s.resultLabel);
  const setQuery = useFaqStore((s) => s.setQuery);
  const selectCategory = useFaqStore((s) => s.selectCategory);
  const toggleItem = useFaqStore((s) => s.toggleItem);
  const reset = useFaqStore((s) => s.reset);

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          {faqContent.title}
        </Text>
      </SettingsHeader>

      <FaqSearchBar
        query={query}
        placeholder={faqContent.searchPlaceholder}
        hint={faqContent.searchHint}
        isSearching={isSearching}
        resultLabel={resultLabel}
        tabs={categoryTabs}
        onChangeQuery={setQuery}
        onSelectCategory={selectCategory}
      />

      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 36 }}
      >
        {categories.length === 0 ? (
          <VStack className="bg-card border-b border-border/90 px-4 py-8 items-start" space="sm">
            <Text variant="heading" size="base">
              {faqContent.emptyTitle}
            </Text>
            <Text variant="secondary" size="sm" className="leading-5">
              {faqContent.emptyMessage}
            </Text>
            <View className="pt-1">
              <Button variant="secondary" size="sm" onPress={reset}>
                <ButtonText>{faqContent.clearSearchLabel}</ButtonText>
              </Button>
            </View>
          </VStack>
        ) : (
          categories.map((category) => (
            <VStack
              key={category.id}
              className="bg-card border-b border-border/90 px-4 py-4"
              space="sm"
            >
              <VStack space="xs" className="pb-1">
                <HStack className="items-baseline justify-between" space="sm">
                  <Text variant="heading" size="base">
                    {category.title}
                  </Text>
                  <Text variant="muted" size="xs">
                    {category.countLabel}
                  </Text>
                </HStack>
                <Text variant="muted" size="xs" className="leading-5">
                  {category.description}
                </Text>
              </VStack>

              {category.items.map((item, index) => (
                <FaqArticleItem
                  key={item.id}
                  item={item}
                  isExpanded={expandedId === item.id}
                  borderVisible={index !== 0}
                  onToggle={toggleItem}
                />
              ))}
            </VStack>
          ))
        )}
      </ScrollView>
    </SettingsShell>
  );
}
