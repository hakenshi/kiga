import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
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
import { CalendarIcon, Check, ChevronDown, X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function WeekDrawer() {
  const colors = useThemeColors();
  const user = useAuthStore((s) => s.user);
  const yearLabel = useFeedFilterStore((f) => f.yearLabel);
  const monthLabel = useFeedFilterStore((f) => f.monthLabel);
  const weekLabel = useFeedFilterStore((f) => f.weekLabel);
  const weeks = useFeedFilterStore((f) => f.weeks);
  const selectWeek = useFeedFilterStore((f) => f.selectWeek);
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
          {weekLabel}
        </ButtonText>
        <ButtonIcon as={ChevronDown} />
      </Button>

      <Drawer
        isOpen={open}
        onClose={() => setOpen(false)}
        anchor="bottom"
        size="md"
      >
        <DrawerBackdrop />
        <DrawerContent className="bg-card rounded-t-3xl pb-6 h-auto">
          <View className="w-full items-center pb-2">
            <View className="w-10 h-1 rounded-full bg-border" />
          </View>
          <DrawerHeader className="border-b border-border/85 pb-3">
            <VStack className="flex-1">
              <Text variant="heading" size="base">
                Selecionar semana
              </Text>
              <Text variant="muted">
                {monthLabel} de {yearLabel} • Apenas semanas até hoje
              </Text>
            </VStack>
            <DrawerCloseButton className="w-8 h-8 rounded-full bg-secondary items-center justify-center p-0">
              <X size={16} color={colors.mutedForeground} />
            </DrawerCloseButton>
          </DrawerHeader>
          <DrawerBody className="mt-3 mb-0">
            <VStack space="sm">
              {weeks.map((mw) => (
                <Pressable
                  key={mw.value}
                  disabled={mw.disabled}
                  onPress={() => {
                    selectWeek(mw.start, mw.end);
                    setOpen(false);
                  }}
                  className={`flex-row items-center justify-between px-3.5 py-3 rounded-2xl border ${mw.isSelected
                      ? "bg-primary border-primary"
                      : mw.disabled
                        ? "bg-secondary/50 border-border/60 opacity-50"
                        : "bg-secondary border-border/85 active:opacity-80"
                    }`}
                >
                  <HStack className="items-center gap-3 flex-1">
                    <View
                      className={`w-8 h-8 rounded-xl border items-center justify-center ${mw.isSelected
                          ? "bg-primary-foreground/15 border-primary-foreground/25"
                          : "bg-card border-border/85"
                        }`}
                    >
                      <Text
                        variant="heading"
                        size="xs"
                        className={`text-[11px] ${mw.isSelected ? "text-primary-foreground" : mw.disabled ? "text-muted-foreground" : "text-foreground"}`}
                      >
                        {mw.indexLabel}
                      </Text>
                    </View>
                    <VStack className="flex-1">
                      <Text
                        variant="primary"
                        size="xs"
                        className={
                          mw.isSelected
                            ? "text-primary-foreground"
                            : mw.disabled
                              ? "text-muted-foreground"
                              : "text-foreground"
                        }
                      >
                        {mw.title}
                      </Text>
                      <Text
                        variant="muted"
                        className={`text-[11px] ${mw.isSelected ? "text-primary-foreground/75" : ""}`}
                      >
                        {mw.subtitle}
                      </Text>
                    </VStack>
                  </HStack>
                  <HStack className="items-center gap-2">
                    {mw.isCurrentWeek && (
                      <View
                        className={`px-2 py-0.5 rounded-full ${mw.isSelected ? "bg-primary-foreground/15" : "bg-accent"}`}
                      >
                        <Text
                          variant="primary"
                          size="xs"
                          className={`text-[10px] ${mw.isSelected ? "text-primary-foreground" : "text-accent-foreground"}`}
                        >
                          Esta semana
                        </Text>
                      </View>
                    )}
                    {mw.isSelected && (
                      <Check size={16} color={colors.primaryForeground} />
                    )}
                  </HStack>
                </Pressable>
              ))}
            </VStack>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
