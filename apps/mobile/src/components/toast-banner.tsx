import { useThemeColors } from "@/components/theme/theme-provider";
import { useToastStore } from "@/stores/toast-store";
import { AlertCircle, Info, X } from "lucide-react-native";
import { memo } from "react";
import { Text } from "@/components/ui/text";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  FadeInUp,
  FadeOutUp,
  ReduceMotion,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const ENTERING = FadeInUp.duration(220)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const EXITING = FadeOutUp.duration(180)
  .easing(Easing.in(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

export const ToastBanner = memo(function ToastBanner() {
  const currentToast = useToastStore((s) => s.currentToast);
  const dismiss = useToastStore((s) => s.dismiss);
  const { top } = useSafeAreaInsets();
  const colors = useThemeColors();

  const isError = currentToast?.type === "error";
  const isAction = currentToast?.type === "action";

  return (
    <View
      pointerEvents="box-none"
      style={{ top: Math.max(top + 8, 16) }}
      className="absolute left-4 right-4 z-50 items-center"
    >
      {currentToast && (
        <Animated.View
          key={currentToast.id}
          entering={ENTERING}
          exiting={EXITING}
          className="w-full max-w-md bg-primary border border-border rounded-2xl px-4 py-3.5 shadow-2xl flex-row items-center justify-between gap-3"
          style={{
            elevation: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.35,
            shadowRadius: 12,
          }}
        >
          <View className="shrink-0">
            {isError ? (
              <AlertCircle size={18} color={colors.destructive} />
            ) : (
              <Info size={18} color={colors.primaryForeground} />
            )}
          </View>

          <Text
            className="text-primary-foreground leading-tight flex-1"
            size="sm"
            weight="bold"
          >
            {currentToast.message}
          </Text>

          {isAction && currentToast.onAction && currentToast.actionLabel && (
            <Pressable
              onPress={() => {
                currentToast.onAction?.();
                dismiss();
              }}
              hitSlop={8}
              className="px-3 py-1.5 rounded-full bg-card active:opacity-80"
            >
              <Text className="text-foreground" size="xs" weight="bold">
                {currentToast.actionLabel}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={dismiss}
            hitSlop={8}
            className="w-6 h-6 rounded-full items-center justify-center active:opacity-70"
          >
            <X size={14} color={colors.primaryForeground} />
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
});
