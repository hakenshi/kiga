import type { PropsWithChildren } from "react";
import { HStack } from "@/components/ui/hstack";

export default function StatisticsHeader({ children }: PropsWithChildren) {
  return (
    <HStack
      className="bg-card border-b border-border/90 px-4 py-2.5 items-center justify-between"
      space="md"
    >
      {children}
    </HStack>
  );
}
