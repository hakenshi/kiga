import type { PropsWithChildren } from "react";
import { VStack } from "@/components/ui/vstack";

export default function StatisticsShell({ children }: PropsWithChildren) {
  return (
    <VStack className="flex-1 bg-background">
      {children}
    </VStack>
  );
}
