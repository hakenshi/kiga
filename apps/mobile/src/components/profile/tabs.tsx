import { useThemeColors } from "@/components/theme/theme-provider";
import {
  MaterialTabBar,
  MaterialTabItem,
  type TabBarProps,
} from "react-native-collapsible-tab-view";

export default function ProfileTabs(props: TabBarProps<string>) {
  const colors = useThemeColors();

  return (
    <MaterialTabBar
      {...props}
      style={{
        backgroundColor: colors.card,
        elevation: 0,
        shadowOpacity: 0,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
      tabStyle={{
        minHeight: 44,
        paddingHorizontal: 4,
        paddingVertical: 10,
      }}
      labelStyle={{
        fontSize: 12,
        fontFamily: "PlusJakartaSans_600SemiBold",
        fontWeight: "normal",
        textTransform: "none",
      }}
      indicatorStyle={{
        backgroundColor: colors.foreground,
        height: 2,
        borderRadius: 999,
      }}
      activeColor={colors.foreground}
      inactiveColor={colors.mutedForeground}
      TabItemComponent={(itemProps) => (
        <MaterialTabItem
          {...itemProps}
          pressColor="transparent"
          pressOpacity={1}
          inactiveOpacity={1}
        />
      )}
    />
  );
}
