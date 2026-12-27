import { VStack } from "@/components/ui/vstack";
import { PropsWithChildren } from "react";
import { useHomeHeader } from "./header-context";

export default function FiltersPanel({ children }: PropsWithChildren) {
  const { hidden } = useHomeHeader();

  if (hidden) {
    return null;
  }

  return (
    <VStack space="md" className="border-b border-border p-3">
      {children}
    </VStack>
  );
}
