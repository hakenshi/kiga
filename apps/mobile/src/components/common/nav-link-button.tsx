import { Href, Link, usePathname } from "expo-router";
import { LucideIcon } from "lucide-react-native";
import { PropsWithChildren } from "react";
import { useThemeColors } from "@/components/theme-provider";
import { Text } from "@/components/ui/text";
import { Pressable, View } from "react-native";

interface Props extends PropsWithChildren {
  Icon: LucideIcon;
  path: string;
  className?: string;
  onPress?: VoidFunction;
}

export default function NavLinkButton({
  Icon,
  onPress,
  path,
  className,
  children,
}: Props) {
  const currentPath = usePathname();
  const colors = useThemeColors();
  const isActive = currentPath.includes(path);

  return (
    <Link href={path as Href} replace={false} push={false} asChild>
      <Pressable
        onPress={onPress}
        className={`flex-1 items-center justify-center py-2 px-2 rounded-2xl active:opacity-70 ${
          isActive ? "bg-secondary" : ""
        } ${className ?? ""}`}
      >
        <View className="w-6 h-6 items-center justify-center">
          <Icon
            size={20}
            color={isActive ? colors.foreground : colors.mutedForeground}
          />
        </View>
        <Text
          variant={isActive ? "primary" : "muted"}
          size="xs"
          className="mt-1"
        >
          {children}
        </Text>
      </Pressable>
    </Link>
  );
}
