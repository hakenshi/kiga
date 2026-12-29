import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useAuthStore } from "@/stores/auth-store";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { CalendarIcon, Check, ChevronDown } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function YearDrawer() {
  const colors = useThemeColors();
  const user = useAuthStore((s) => s.user);
  const yearLabel = useFeedFilterStore((f) => f.yearLabel);
  const years = useFeedFilterStore((f) => f.years);
  const selectYear = useFeedFilterStore((f) => f.selectYear);
  const syncFilters = useFeedFilterStore((f) => f.sync);
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="flex-1 px-2"
        onPress={() => {
          syncFilters(user?.id, user?.createdAt);
          setOpen(true);
        }}
        disabled={open}
      >
        <ButtonIcon as={CalendarIcon} />
        <ButtonText numberOfLines={1} className="font-semibold">
          {yearLabel}
        </ButtonText>
        <ButtonIcon as={ChevronDown} />
      </Button>

      <Drawer isOpen={open} onClose={() => setOpen(false)}>
        <DrawerContent>
          <DrawerHeader>
            <VStack className="flex-1">
              <Text variant="heading" size="base">
                Selecionar ano
              </Text>
              <Text variant="muted">
                Apenas anos desde a criação da sua conta
              </Text>
            </VStack>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <View className="flex-row flex-wrap gap-2.5">
              {years.map((y) => (
                <Pressable
                  key={y.value}
                  disabled={y.disabled}
                  onPress={() => {
                    selectYear(y.date);
                    setOpen(false);
                  }}
                  className={`flex-1 min-w-[30%] h-18 rounded-2xl p-3 border justify-between ${y.isSelected
                    ? "bg-primary border-primary"
                    : y.disabled
                      ? "bg-secondary/50 border-border/60 opacity-50"
                      : "bg-secondary border-border/85 active:opacity-80"
                    }`}
                >
                  <HStack className="justify-between items-center">
                    <Text
                      variant="heading"
                      size="base"
                      className={
                        y.isSelected
                          ? "text-primary-foreground"
                          : y.disabled
                            ? "text-muted-foreground"
                            : "text-foreground"
                      }
                    >
                      {y.label}
                    </Text>
                    {y.isSelected && (
                      <Check size={15} color={colors.primaryForeground} />
                    )}
                  </HStack>
                  <Text
                    variant="muted"
                    className={`text-[11px] ${y.isSelected ? "text-primary-foreground/75" : ""}`}
                  >
                    {y.subtitle}
                  </Text>
                </Pressable>
              ))}
            </View>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
