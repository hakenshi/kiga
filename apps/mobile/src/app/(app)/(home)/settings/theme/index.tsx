import FloatingActionButton from "@/components/common/floating-action-button";
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import ThemeSwitcher from "@/components/settings/theme-switcher";
import { HStack } from "@/components/ui/hstack";
import { CircleIcon } from "@/components/ui/icon";

import {
  Radio,
  RadioGroup,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
} from "@/components/ui/radio";
import { Text } from "@/components/ui/text";
import {
  useResolvedThemeVariant,
  useThemeColors,
} from "@/components/theme-provider";
import { useThemes, useUpdateTheme } from "@/queries/themes/hooks";
import { Link } from "expo-router";
import { ArrowLeftIcon, Circle } from "lucide-react-native";
import { Pressable, ScrollView, View } from "react-native";

export default function ThemePage() {
  const activeVariant = useResolvedThemeVariant();
  const themes = useThemes(activeVariant);
  const updateTheme = useUpdateTheme();
  const colors = useThemeColors();

  const activeTheme = themes[0];
  const selectedTheme = activeTheme ? String(activeTheme.id) : "";

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Tema
        </Text>
      </SettingsHeader>
      <SettingsContent>
        <HStack className="items-center justify-between">
          <Text weight="bold">Modo do tema</Text>
          <ThemeSwitcher />
        </HStack>
      </SettingsContent>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 60,
          backgroundColor: colors.card,
        }}
      >
        <RadioGroup
          className="gap-0"
          value={selectedTheme}
          onChange={(id) =>
            updateTheme.mutate({ themeId: Number(id), data: { active: true } })
          }
        >
          {themes.map((t, index) => (
            <View
              className={`${index !== 0 ? "border-t" : ""} border-border/85 w-full px-2 py-4 bg-card`}
              key={t.id}
            >
              <Radio
                value={String(t.id)}
                className="items-center justify-between"
                hitSlop={10}
              >
                <HStack space="sm">
                  <HStack
                    className={`items-center`}
                    style={{
                      backgroundColor: t.background,
                      borderWidth: 1,
                      borderRadius: 5,
                      borderColor: t.border,
                    }}
                  >
                    <Circle fill={t.primary} strokeWidth={0} size={16} />
                    <Circle fill={t.accent} strokeWidth={0} size={20} />
                  </HStack>
                  <Text weight="bold">{t.name}</Text>
                </HStack>
                <RadioLabel className="font-jakarta text-sm">
                  {t.active ? "Em uso" : ""}
                </RadioLabel>
                <RadioIndicator>
                  <RadioIcon as={CircleIcon} />
                </RadioIndicator>
              </Radio>
            </View>
          ))}
        </RadioGroup>
      </ScrollView>
      <Link href="/settings/theme/new" asChild>
        <FloatingActionButton />
      </Link>
    </SettingsShell>
  );
}
