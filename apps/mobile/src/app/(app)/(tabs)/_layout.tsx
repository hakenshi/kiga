import {
  ChartBar,
  HomeIcon,
  SettingsIcon,
  UserIcon,
} from "lucide-react-native";
import { MaterialTopTabBarProps, TopTabs } from "expo-router/js-top-tabs";
import HomeTabs from "@/components/home/tabs";
import { useThemeColors } from "@/components/theme/theme-provider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { VStack } from "@/components/ui/vstack";
export default function TabsLayout() {
  const { top } = useSafeAreaInsets();
  const colors = useThemeColors();

  return (
    <VStack className="flex-1 bg-background" style={{ paddingTop: top }}>
      <TopTabs
        backBehavior="history"
        tabBar={(props: MaterialTopTabBarProps) => <HomeTabs {...props} />}
        tabBarPosition={"bottom"}
        screenOptions={{
          lazy: true,
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
        <TopTabs.Screen
          name="home"
          options={{
            title: "Feed",
            tabBarIcon: ({ color }: { color: string }) => (
              <HomeIcon color={color} size={20} />
            ),
          }}
        />
        <TopTabs.Screen
          name="statistics"
          options={{
            title: "Estatísticas",
            tabBarIcon: ({ color }: { color: string }) => (
              <ChartBar color={color} size={20} />
            ),
          }}
        />
        <TopTabs.Screen
          name="settings"
          options={{
            title: "Configurações",
            tabBarIcon: ({ color }: { color: string }) => (
              <SettingsIcon color={color} size={20} />
            ),
          }}
        />
        <TopTabs.Screen
          name="profile"
          options={{
            title: "Meu Kiga",
            tabBarIcon: ({ color }: { color: string }) => (
              <UserIcon color={color} size={20} />
            ),
          }}
        />
      </TopTabs>
    </VStack>
  );
}
