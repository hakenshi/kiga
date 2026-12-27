import Logo from "@/components/common/logo";
import { useThemeColors } from "@/components/theme/theme-provider";
import {
  Button,
  ButtonGroup,
  ButtonIcon,
  ButtonText,
} from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon } from "@/components/ui/input";
import { VStack } from "@/components/ui/vstack";
import { Tabs, usePathname } from "expo-router";
import {
  CalendarIcon,
  ChartBar,
  Check,
  ChevronDown,
  HomeIcon,
  SearchIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  UserIcon,
  X,
} from "lucide-react-native";
import { useEffect, useState } from "react";
import { Text } from "@/components/ui/text";
import { AppState, Pressable, View } from "react-native";
import { revalidateNoteCaches } from "@/stores/revalidate-note-caches";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
} from "@/components/ui/drawer";
import { useAuthStore } from "@/stores/auth-store";
import { useFeedFilterStore } from "@/stores/feed-filter-store";

const TABS = [
  { name: "home/index", path: "/home", label: "Feed", icon: HomeIcon },
  {
    name: "statistics/index",
    path: "/statistics",
    label: "Estatísticas",
    icon: ChartBar,
  },
  {
    name: "settings/index",
    path: "/settings",
    label: "Configurações",
    icon: SettingsIcon,
  },
  {
    name: "profile/index",
    path: "/profile",
    label: "Meu Kiga",
    icon: UserIcon,
  },
] as const;

export default function HomeLayout() {
  const { top, bottom } = useSafeAreaInsets();
  const colors = useThemeColors();
  const currentPath = usePathname();
  const user = useAuthStore((s) => s.user);
  const [hidden, setHidden] = useState(true);
  const [yearDrawerOpen, setYearDrawerOpen] = useState(false);
  const [monthDrawerOpen, setMonthDrawerOpen] = useState(false);
  const [weekDrawerOpen, setWeekDrawerOpen] = useState(false);

  const yearLabel = useFeedFilterStore((f) => f.yearLabel);
  const monthLabel = useFeedFilterStore((f) => f.monthLabel);
  const weekLabel = useFeedFilterStore((f) => f.weekLabel);
  const years = useFeedFilterStore((f) => f.years);
  const months = useFeedFilterStore((f) => f.months);
  const weeks = useFeedFilterStore((f) => f.weeks);
  const days = useFeedFilterStore((f) => f.days);
  const syncFilters = useFeedFilterStore((f) => f.sync);
  const selectYear = useFeedFilterStore((f) => f.selectYear);
  const selectMonth = useFeedFilterStore((f) => f.selectMonth);
  const selectWeek = useFeedFilterStore((f) => f.selectWeek);
  const updateWeekDaysCurrent = useFeedFilterStore((f) => f.updateCurrent);
  const updateQuery = useFeedFilterStore((f) => f.updateQuery);
  const query = useFeedFilterStore((f) => f.query);
  const resetFilters = useFeedFilterStore((f) => f.reset);
  const activeFilterLabel = useFeedFilterStore((f) => f.activeFilterLabel);

  useEffect(() => {
    revalidateNoteCaches();
    syncFilters(user?.id, user?.createdAt);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        revalidateNoteCaches();
        syncFilters(user?.id, user?.createdAt);
      }
    });
    return () => subscription.remove();
  }, [currentPath, syncFilters, user?.createdAt, user?.id]);

  return (
    <VStack className="flex-1 bg-background" style={{ paddingTop: top }}>
      <HStack
        className={`${currentPath !== "/home" ? "hidden" : "flex"} ${hidden && "border-b border-border"} ${hidden ? "p-3" : "px-3 pt-3"} `}
        space="md"
      >
        <Logo size="sm" />
        {currentPath === "/home" && (
          <>
            <Input className="flex-1">
              <InputIcon as={SearchIcon} />
              <InputField
                placeholder="Procure uma nota..."
                value={query}
                onChangeText={updateQuery}
              />
            </Input>
            <Button
              onPress={() => {
                syncFilters(user?.id, user?.createdAt);
                setHidden((h) => !h);
              }}
            >
              <ButtonText>Filtros</ButtonText>
              <ButtonIcon size="lg" as={SlidersHorizontalIcon} />
            </Button>
          </>
        )}
      </HStack>
      {!hidden && currentPath === "/home" && (
        <VStack space="md" className="border-b border-border p-3">
          <ButtonGroup className="w-full items-center" space="xs">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 px-2"
              onPress={() => {
                syncFilters(user?.id, user?.createdAt);
                setYearDrawerOpen(true);
              }}
              disabled={yearDrawerOpen}
            >
              <ButtonIcon as={CalendarIcon} />
              <ButtonText numberOfLines={1} className="font-semibold">
                {yearLabel}
              </ButtonText>
              <ButtonIcon as={ChevronDown} />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 px-2"
              onPress={() => {
                syncFilters(user?.id, user?.createdAt);
                setMonthDrawerOpen(true);
              }}
              disabled={monthDrawerOpen}
            >
              <ButtonIcon as={CalendarIcon} />
              <ButtonText numberOfLines={1} className="font-semibold">
                {monthLabel}
              </ButtonText>
              <ButtonIcon as={ChevronDown} />
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1 px-2"
              onPress={() => {
                syncFilters(user?.id, user?.createdAt);
                setWeekDrawerOpen(true);
              }}
              disabled={weekDrawerOpen}
            >
              <ButtonIcon as={CalendarIcon} />
              <ButtonText numberOfLines={1} className="font-semibold">
                {weekLabel}
              </ButtonText>
              <ButtonIcon as={ChevronDown} />
            </Button>
          </ButtonGroup>
          <ButtonGroup className="w-full justify-between" space="xs">
            {days.map((day) => (
              <Button
                key={day.value}
                size="sm"
                variant={day.isSelected ? "default" : "secondary"}
                disabled={day.disabled}
                onPress={() => updateWeekDaysCurrent(day.date)}
                className={`flex-1 px-0 py-1.5 flex-col gap-0.5 ${day.disabled ? "opacity-40" : ""}`}
              >
                <ButtonText numberOfLines={1}>{day.dayName}</ButtonText>
                <ButtonText numberOfLines={1}>{day.dayNumber}</ButtonText>
              </Button>
            ))}
          </ButtonGroup>

          <Drawer
            isOpen={yearDrawerOpen}
            onClose={() => setYearDrawerOpen(false)}
            anchor="bottom"
            size="sm"
          >
            <DrawerBackdrop />
            <DrawerContent className="bg-card rounded-t-3xl pb-6 h-auto">
              <View className="w-full items-center pb-2">
                <View className="w-10 h-1 rounded-full bg-border" />
              </View>
              <DrawerHeader className="border-b border-border/85 pb-3">
                <VStack className="flex-1">
                  <Text variant="heading" size="base">
                    Selecionar ano
                  </Text>
                  <Text variant="muted">
                    Apenas anos desde a criação da sua conta
                  </Text>
                </VStack>
                <DrawerCloseButton className="w-8 h-8 rounded-full bg-secondary items-center justify-center p-0">
                  <X size={16} color={colors.mutedForeground} />
                </DrawerCloseButton>
              </DrawerHeader>
              <DrawerBody className="mt-3 mb-0">
                <View className="flex-row flex-wrap gap-2.5">
                  {years.map((y) => (
                    <Pressable
                      key={y.value}
                      disabled={y.disabled}
                      onPress={() => {
                        selectYear(y.date);
                        setYearDrawerOpen(false);
                      }}
                      className={`flex-1 min-w-[30%] h-18 rounded-2xl p-3 border justify-between ${
                        y.isSelected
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

          <Drawer
            isOpen={monthDrawerOpen}
            onClose={() => setMonthDrawerOpen(false)}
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
                    Selecionar mês
                  </Text>
                  <Text variant="muted">
                    {yearLabel} • Meses futuros ou sem notas ficam bloqueados
                  </Text>
                </VStack>
                <DrawerCloseButton className="w-8 h-8 rounded-full bg-secondary items-center justify-center p-0">
                  <X size={16} color={colors.mutedForeground} />
                </DrawerCloseButton>
              </DrawerHeader>
              <DrawerBody className="mt-3 mb-0">
                <View className="flex-row flex-wrap gap-2.5">
                  {months.map((m) => (
                    <Pressable
                      key={m.value}
                      disabled={m.disabled}
                      onPress={() => {
                        selectMonth(m.date);
                        setMonthDrawerOpen(false);
                      }}
                      className={`w-[31%] h-15 rounded-2xl px-2.5 border items-center justify-center gap-0.5 ${
                        m.isSelected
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

          <Drawer
            isOpen={weekDrawerOpen}
            onClose={() => setWeekDrawerOpen(false)}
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
                        setWeekDrawerOpen(false);
                      }}
                      className={`flex-row items-center justify-between px-3.5 py-3 rounded-2xl border ${
                        mw.isSelected
                          ? "bg-primary border-primary"
                          : mw.disabled
                            ? "bg-secondary/50 border-border/60 opacity-50"
                            : "bg-secondary border-border/85 active:opacity-80"
                      }`}
                    >
                      <HStack className="items-center gap-3 flex-1">
                        <View
                          className={`w-8 h-8 rounded-xl border items-center justify-center ${
                            mw.isSelected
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
        </VStack>
      )}
      {currentPath === "/home" && activeFilterLabel && (
        <HStack className="bg-secondary border-b border-border px-3 py-2 items-center gap-2">
          <Text
            className="flex-1"
            variant="secondary"
            size="xs"
            weight="medium"
          >
            {activeFilterLabel}
          </Text>
          <Pressable
            onPress={resetFilters}
            hitSlop={8}
            className="flex-row items-center gap-1 active:opacity-70"
          >
            <X size={13} color={colors.foreground} />
            <Text variant="primary" size="xs">
              Ver todos
            </Text>
          </Pressable>
        </HStack>
      )}
      <Tabs
        backBehavior="history"
        tabBar={({ state, navigation }) => {
          const currentRouteName = state.routes[state.index]?.name;

          return (
            <HStack
              className="bg-background border-t border-border pt-2.5 px-2 w-full justify-around"
              style={{ paddingBottom: Math.max(bottom, 12) }}
            >
              {TABS.map((tab) => {
                const isFocused =
                  currentRouteName === tab.name ||
                  currentPath.startsWith(tab.path);
                const route = state.routes.find((r) => r.name === tab.name);

                const handlePress = () => {
                  const event = route
                    ? navigation.emit({
                        type: "tabPress",
                        target: route.key,
                        canPreventDefault: true,
                      })
                    : undefined;

                  if (!isFocused && !event?.defaultPrevented) {
                    navigation.navigate(tab.name);
                  }
                };

                return (
                  <Pressable
                    key={tab.name}
                    onPress={handlePress}
                    className={`flex-1 items-center justify-center py-2 px-1 rounded-2xl active:opacity-70 ${
                      isFocused ? "bg-secondary" : ""
                    }`}
                  >
                    <View className="w-6 h-6 items-center justify-center">
                      <tab.icon
                        size={20}
                        color={
                          isFocused ? colors.foreground : colors.mutedForeground
                        }
                      />
                    </View>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.85}
                      variant={isFocused ? "primary" : "muted"}
                      size="xs"
                      className="mt-1"
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </HStack>
          );
        }}
        screenOptions={{
          headerShown: false,
        }}
      >
        <Tabs.Screen name="home/index" options={{ title: "Feed" }} />
        <Tabs.Screen
          name="settings/index"
          options={{ title: "Configurações" }}
        />
        <Tabs.Screen
          name="statistics/index"
          options={{ title: "Estatísticas" }}
        />
        <Tabs.Screen name="profile/index" options={{ title: "Meu Kiga" }} />
      </Tabs>
    </VStack>
  );
}
