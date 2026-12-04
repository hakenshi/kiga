import { PropsWithChildren } from "react";
import { HStack } from "../ui/hstack";
import { Text } from "../ui/text";
export default function SettingsHeader({ children }: PropsWithChildren) {
  return (
    <HStack className="bg-white border-b border-zinc-200 px-4 py-2.5 items-center justify-start" space="md">
      {children}
    </HStack>
  )
}
