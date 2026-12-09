import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";

export default function SettingsShell({ children }: PropsWithChildren) {
  return (
    <VStack className="flex-1 bg-background">
      {children}
    </VStack>
  )
}
