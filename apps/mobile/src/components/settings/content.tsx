import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";

export default function SettingsContent({ children }: PropsWithChildren) {
  return (
    <VStack className="bg-white px-4 py-3" space="md">
      {children}
    </VStack>
  )
}
