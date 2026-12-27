import ProfileHeader from "@/components/profile/header";
import { useThemeColors } from "@/components/theme/theme-provider";
import { TopTabs } from "expo-router/js-top-tabs";
import { View } from "react-native";

export default function ProfileLayout() {

  const colors = useThemeColors()

  return (
    <View className="flex-1 bg-background">
      <TopTabs
        screenOptions={{
          sceneStyle: {
            backgroundColor: colors.background
          },
          lazy: true,
          tabBarStyle: {
            backgroundColor: colors.card,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          },
          tabBarItemStyle: {
            minHeight: 44,
            paddingHorizontal: 4,
            paddingVertical: 10,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontFamily: "PlusJakartaSans_600SemiBold",
            fontWeight: "normal",
            textTransform: "none",
          },
          tabBarIndicatorStyle: {
            backgroundColor: colors.foreground,
            height: 2,
            borderRadius: 999,
            width: 32,
            marginHorizontal: "auto",
          },
          tabBarActiveTintColor: colors.foreground,
          tabBarInactiveTintColor: colors.mutedForeground,
          tabBarPressColor: "transparent",
          tabBarPressOpacity: 1,
          tabBarAndroidRipple: {
            borderless: false,
            color: "transparent",
          },
        }}
      >

        <TopTabs.Screen
          name="notes"
          options={{
            title: "Registros"
          }}
        />
        <TopTabs.Screen
          name="threads"
          options={{
            title: "Reflexões"
          }}
        />
        <TopTabs.Screen
          name="liked"
          options={{
            title: "Guardados"
          }}
        />
        <TopTabs.Screen
          name="midia"
          options={{
            title: "Mídia"
          }}
        />

      </TopTabs>
    </View>
  )
}
