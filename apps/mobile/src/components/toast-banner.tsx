import { useToastStore } from "@/stores/toast-store";
import { AlertCircle, Info, X } from "lucide-react-native";
import { memo } from "react";
import { Text } from "@/components/ui/text";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export const ToastBanner = memo(function ToastBanner() {
  const currentToast = useToastStore((s) => s.currentToast);
  const dismiss = useToastStore((s) => s.dismiss);
  const { top } = useSafeAreaInsets();

  if (!currentToast) return null;

  const isError = currentToast.type === "error";
  const isAction = currentToast.type === "action";

  return (
    <View
      pointerEvents="box-none"
      style={{ top: Math.max(top + 8, 16) }}
      className="absolute left-4 right-4 z-50 items-center"
    >
      <View
        className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3.5 shadow-2xl flex-row items-center justify-between gap-3"
        style={{
          elevation: 10,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.35,
          shadowRadius: 12,
        }}
      >
        {/* Ícone de status */}
        <View className="shrink-0">
          {isError ? (
            <AlertCircle size={18} color="#EF4444" />
          ) : (
            <Info size={18} color="#A1A1AA" />
          )}
        </View>

        {/* Mensagem simples e direta */}
        <Text color="white" size="sm" weight="bold" className="leading-tight flex-1">
          {currentToast.message}
        </Text>

        {/* Botão de ação (ex: Desfazer) */}
        {isAction && currentToast.onAction && currentToast.actionLabel && (
          <Pressable
            onPress={() => {
              currentToast.onAction?.();
              dismiss();
            }}
            hitSlop={8}
            className="px-3 py-1.5 rounded-full bg-white active:bg-zinc-200"
          >
            <Text color="black" size="xs" weight="bold">
              {currentToast.actionLabel}
            </Text>
          </Pressable>
        )}

        {/* Botão fechar */}
        <Pressable
          onPress={dismiss}
          hitSlop={8}
          className="w-6 h-6 rounded-full items-center justify-center active:bg-white/10"
        >
          <X size={14} color="#71717A" />
        </Pressable>
      </View>
    </View>
  );
});
