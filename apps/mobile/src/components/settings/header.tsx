import { PropsWithChildren } from "react";
import { HStack } from "../ui/hstack";
import { Text } from "../ui/text";

interface Props extends PropsWithChildren {
  justify?: "start" | "between"
}
export default function SettingsHeader({ justify, children }: Props) {
  return (
    <HStack className={`bg-card border-b border-border/90 px-4 py-2.5 items-center justify-${justify}`} space="md">
      {children}
    </HStack>
  )
}
