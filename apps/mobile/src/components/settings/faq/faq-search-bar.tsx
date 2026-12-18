import { SearchIcon, XIcon } from "lucide-react-native";
import { Pressable, ScrollView } from "react-native";
import { useThemeColors } from "@/components/theme-provider";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import faqContent from "@/lib/data/settings-faq.json";
import { useFaqStore } from "@/stores/faq-store";

export default function FaqSearchBar() {
  const colors = useThemeColors();
  const query = useFaqStore((s) => s.query);
  const isSearching = useFaqStore((s) => s.isSearching);
  const resultLabel = useFaqStore((s) => s.resultLabel);
  const tabs = useFaqStore((s) => s.categoryTabs);
  const selectedCategoryId = useFaqStore((s) => s.selectedCategoryId);
  const setQuery = useFaqStore((s) => s.setQuery);
  const selectCategory = useFaqStore((s) => s.selectCategory);

  return (
    <VStack
      className="bg-card border-b border-border/90 pt-3 pb-2.5"
      space="sm"
    >
      <VStack className="px-4" space="xs">
        <Input className="bg-secondary/70 border-border/85 rounded-xl px-3">
          <InputIcon as={SearchIcon} />
          <InputField
            value={query}
            onChangeText={setQuery}
            placeholder={faqContent.searchPlaceholder}
            returnKeyType="search"
          />
          {isSearching && (
            <Pressable
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Limpar busca"
              onPress={() => setQuery("")}
            >
              <XIcon size={16} color={colors.mutedForeground} />
            </Pressable>
          )}
        </Input>

        <Text variant="muted" size="xs">
          {isSearching ? resultLabel : faqContent.searchHint}
        </Text>
      </VStack>

      {!isSearching && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 16 }}
        >
          <HStack space="xs">
            {tabs.map((tab) => {
              const isSelected = tab.id === selectedCategoryId;
              return (
                <Pressable
                  key={tab.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => selectCategory(tab.id)}
                  className={`rounded-full border px-3 py-1.5 active:opacity-80 ${
                    isSelected
                      ? "bg-primary border-primary"
                      : "bg-secondary border-border/85"
                  }`}
                >
                  <Text
                    size="xs"
                    weight={isSelected ? "semibold" : "medium"}
                    className={
                      isSelected
                        ? "text-primary-foreground"
                        : "text-secondary-foreground"
                    }
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              );
            })}
          </HStack>
        </ScrollView>
      )}
    </VStack>
  );
}
