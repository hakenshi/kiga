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

export default function MonthDrawer() {
  const colors = useThemeColors();
  const user = useAuthStore((s) => s.user);
  const yearLabel = useFeedFilterStore((f) => f.yearLabel);
  const monthLabel = useFeedFilterStore((f) => f.monthLabel);
  const months = useFeedFilterStore((f) => f.months);
  const selectMonth = useFeedFilterStore((f) => f.selectMonth);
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
          {monthLabel}
        </ButtonText>
        <ButtonIcon as={ChevronDown} />
      </Button>

      <Drawer isOpen={open} onClose={() => setOpen(false)}>
        <DrawerContent>
          <DrawerHeader>
            <VStack className="flex-1">
              <Text variant="heading" size="base">
                Selecionar mês
              </Text>
              <Text variant="muted">
                {yearLabel} • Meses futuros ou sem notas ficam bloqueados
              </Text>
            </VStack>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <View className="flex-row flex-wrap gap-2.5">
              {months.map((m) => (
                <Pressable
                  key={m.value}
                  disabled={m.disabled}
                  onPress={() => {
                    selectMonth(m.date);
                    setOpen(false);
                  }}
                  className={`w-[31%] h-15 rounded-2xl px-2.5 border items-center justify-center gap-0.5 ${m.isSelected
                      ? "bg-primary border-primary"
                      : m.disabled
                        ? "bg-secondary/50 border-border/60 opacity-50"
                        : "bg-secondary border-border/85 active:opacity-80"
                    }`}
                >
                  <HStack className="items-center gap-1">
                    <Text
                      variant="primary"
                      size="xs"
                      className={
                        m.isSelected
                          ? "text-primary-foreground"
                          : m.disabled
                            ? "text-muted-foreground"
                            : "text-foreground"
                      }
                    >
                      {m.label}
                    </Text>
                    {m.isSelected && (
                      <Check size={12} color={colors.primaryForeground} />
                    )}
                  </HStack>
                  <Text
                    variant="muted"
                    className={`text-[10px] ${m.isSelected ? "text-primary-foreground/75" : ""}`}
                  >
                    {m.subtitle}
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
