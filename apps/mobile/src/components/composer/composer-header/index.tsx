import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { PropsWithChildren } from "react";
import { HStack } from "@/components/ui/hstack";
import { VStack } from "@/components/ui/vstack";

export default function ComposerHeader({ children }: PropsWithChildren) {
  const { top } = useSafeAreaInsets();

  return (
    <VStack
      style={{ paddingTop: top }}
      className="bg-card border-b border-border/85"
    >
      <HStack className="px-4 h-14 justify-between items-center">
        {children}
      </HStack>
    </VStack>
  );
}
