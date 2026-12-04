import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { Button, ButtonGroup, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { CircleIcon } from "@/components/ui/icon";

import { Radio, RadioGroup, RadioIcon, RadioIndicator, RadioLabel } from "@/components/ui/radio";
import { Text } from "@/components/ui/text";
import { useThemes } from "@/queries/themes/hooks";
import { Link } from "expo-router";
import { ArrowLeftIcon, Circle } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

type ThemeVariants = "Claro" | "Escuro" | "Sistema"
export default function ThemePage() {
  const [active, setActive] = useState<ThemeVariants>("Claro")
  const variants: ThemeVariants[] = ["Claro", "Escuro", "Sistema"]

  const themes = useThemes()
  const activeTheme = themes.find(t => t.active)
  const [selectedTheme, setSelectedTheme] = useState(activeTheme?.name)

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable hitSlop={10}>
            <ArrowLeftIcon size={16} color="gray" />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg" shade={950}>
          Tema
        </Text>
      </SettingsHeader>
      <SettingsContent>
        <HStack className="items-center justify-between">
          <Text weight="bold">
            Modo do tema
          </Text>
          <ButtonGroup>
            {variants.map((item, i) => (
              <Button onPress={() => setActive(item)} key={i} size="sm" variant={item.includes(active) ? "default" : "secondary"} rounding="lg">
                <ButtonText>
                  {item}
                </ButtonText>
              </Button>
            ))}
          </ButtonGroup>
        </HStack>
      </SettingsContent>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 60,
          backgroundColor: "white"
        }}>
        {themes.map((t, index) => (
          <RadioGroup
            key={t.id}
            value={selectedTheme}
            onChange={setSelectedTheme}
            className={`${index !== 0 ? "border-t" : ""} border-zinc-200 w-full px-2 py-4 bg-white`}
          >
            <Radio
              value={String(t.id)}
              className="items-center justify-between"
              hitSlop={10}
            >
              <HStack space="sm">
                <View className={`bg-[${t.background}]`}>
                  <Circle fill={t.background} />
                </View>
                <Text weight="bold">
                  {t.name}
                </Text>
              </HStack>
              <RadioLabel className="font-jakarta text-sm">
                {t.active ? "Em uso" : ""}
              </RadioLabel>
              <RadioIndicator>
                <RadioIcon as={CircleIcon} />
              </RadioIndicator>
            </Radio>
          </RadioGroup>
        ))
        }
      </ScrollView >
    </SettingsShell >
  )
}
