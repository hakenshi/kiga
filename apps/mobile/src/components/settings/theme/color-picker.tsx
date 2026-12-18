import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import type { ColorFamily } from "@/lib/data/colors";
import { ArrowLeftIcon, CheckIcon, PlusIcon } from "lucide-react-native";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";

interface Props {
  title: string;
  description?: string;
  colors: ColorFamily[];
  initialColor: string;
  renderPreview?: (selectedHex: string) => ReactNode;
  onConfirm: (hex: string) => void;
  onBack: () => void;
}

function getContrastColor(hex: string): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return "#18181B";
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#18181B" : "#FFFFFF";
}

function findFamilyIndex(colors: ColorFamily[], hex: string): number {
  const normalized = hex.toUpperCase();
  const exact = colors.findIndex((family) =>
    family.shades.some((shade) => shade.toUpperCase() === normalized),
  );
  return exact >= 0 ? exact : 0;
}

const COLUMNS = 5;

function chunkColors(
  colors: ColorFamily[],
): { family: ColorFamily; index: number }[][] {
  const rows: { family: ColorFamily; index: number }[][] = [];
  for (let i = 0; i < colors.length; i += COLUMNS) {
    rows.push(
      colors.slice(i, i + COLUMNS).map((family, offset) => ({
        family,
        index: i + offset,
      })),
    );
  }
  return rows;
}

export default function ThemeColorPicker({
  title,
  description = "Escolha uma cor e ajuste o tom abaixo para aplicar no seu tema.",
  colors,
  initialColor,
  renderPreview,
  onConfirm,
  onBack,
}: Props) {
  const appColors = useThemeColors();
  const initialFamilyIndex = findFamilyIndex(colors, initialColor);
  const initialFamily = colors[initialFamilyIndex] ?? colors[0];

  const [selectedFamilyIndex, setSelectedFamilyIndex] =
    useState(initialFamilyIndex);
  const [selectedHex, setSelectedHex] = useState(
    initialColor || initialFamily?.preview || "#18181B",
  );

  const activeFamily = colors[selectedFamilyIndex] ?? colors[0];
  const previewTextColor = getContrastColor(selectedHex);
  const colorRows = chunkColors(colors);

  const handleSelectFamily = (index: number) => {
    const nextFamily = colors[index];
    if (!nextFamily) return;

    const currentShadeIndex = activeFamily
      ? activeFamily.shades.findIndex(
          (shade) => shade.toUpperCase() === selectedHex.toUpperCase(),
        )
      : -1;

    setSelectedFamilyIndex(index);

    if (
      currentShadeIndex >= 0 &&
      currentShadeIndex < nextFamily.shades.length
    ) {
      setSelectedHex(nextFamily.shades[currentShadeIndex]);
      return;
    }

    setSelectedHex(nextFamily.preview);
  };

  return (
    <SettingsShell>
      <SettingsHeader justify="start">
        <Pressable hitSlop={10} onPress={onBack}>
          <ArrowLeftIcon size={18} color={appColors.foreground} />
        </Pressable>
        <Text weight="bold" size="lg">
          {title}
        </Text>
      </SettingsHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 24 }}
      >
        <SettingsContent className="border-b border-border/85">
          <VStack space="xs">
            <Text weight="bold" size="base">
              {title}
            </Text>
            <Text variant="secondary" size="xs">
              {description}
            </Text>
          </VStack>
          {renderPreview ? (
            renderPreview(selectedHex)
          ) : (
            <View
              style={{ backgroundColor: selectedHex }}
              className="w-full h-11 rounded-xl border border-border/85 flex-row items-center justify-center gap-2"
            >
              <PlusIcon size={16} color={previewTextColor} />
              <Text
                weight="semibold"
                size="sm"
                style={{ color: previewTextColor }}
              >
                Nova nota
              </Text>
            </View>
          )}
        </SettingsContent>

        {activeFamily && (
          <SettingsContent className="border-b border-border/85">
            <HStack className="items-center justify-between">
              <Text weight="bold" size="sm">
                Tom de {activeFamily.name.toLowerCase()}
              </Text>
              <Text variant="muted" size="xs">
                {selectedHex.toUpperCase()}
              </Text>
            </HStack>
            <HStack className="items-center w-full gap-1">
              {activeFamily.shades.map((shade) => {
                const isSelectedShade =
                  shade.toUpperCase() === selectedHex.toUpperCase();
                const checkColor = getContrastColor(shade);

                return (
                  <Pressable
                    key={shade}
                    hitSlop={4}
                    onPress={() => setSelectedHex(shade)}
                    className={`flex-1 aspect-square rounded-full items-center justify-center ${
                      isSelectedShade
                        ? "border-2 border-foreground"
                        : "border border-border/85"
                    }`}
                    style={{ backgroundColor: shade }}
                  >
                    {isSelectedShade && (
                      <CheckIcon
                        size={12}
                        color={checkColor}
                        strokeWidth={2.5}
                      />
                    )}
                  </Pressable>
                );
              })}
            </HStack>
          </SettingsContent>
        )}

        <SettingsContent>
          <Text weight="bold" size="base">
            Escolha uma cor
          </Text>
          <VStack space="xs">
            {colorRows.map((row, rowIndex) => (
              <HStack key={rowIndex} className="w-full">
                {row.map(({ family, index }) => {
                  const isSelected = index === selectedFamilyIndex;
                  const checkColor = getContrastColor(family.preview);

                  return (
                    <Pressable
                      key={family.name}
                      onPress={() => handleSelectFamily(index)}
                      className="flex-1 items-center py-2.5 gap-1.5 active:opacity-70"
                    >
                      <View
                        style={{ backgroundColor: family.preview }}
                        className={`w-10 h-10 rounded-full items-center justify-center ${
                          isSelected
                            ? "border-2 border-foreground"
                            : "border border-border/85"
                        }`}
                      >
                        {isSelected && (
                          <CheckIcon
                            size={16}
                            color={checkColor}
                            strokeWidth={2.5}
                          />
                        )}
                      </View>
                      <Text
                        size="xs"
                        weight={isSelected ? "bold" : "normal"}
                        variant={isSelected ? "primary" : "secondary"}
                        numberOfLines={1}
                      >
                        {family.name}
                      </Text>
                    </Pressable>
                  );
                })}
                {Array.from({ length: COLUMNS - row.length }).map(
                  (_, emptyIndex) => (
                    <View key={`empty-${emptyIndex}`} className="flex-1" />
                  ),
                )}
              </HStack>
            ))}
          </VStack>
        </SettingsContent>
      </ScrollView>

      <View className="bg-card border-t border-border/85 px-4 py-3">
        <Button onPress={() => onConfirm(selectedHex)} className="w-full">
          <ButtonText>
            {activeFamily
              ? `Usar ${activeFamily.name.toLowerCase()}`
              : "Confirmar cor"}
          </ButtonText>
        </Button>
      </View>
    </SettingsShell>
  );
}
