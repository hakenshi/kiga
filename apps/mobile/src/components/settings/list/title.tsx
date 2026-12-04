import { Text } from "@/components/ui/text";
import { PropsWithChildren } from "react";

export default function SettingsTitle({ children }: PropsWithChildren) {
      return (
            <Text weight="semibold" size="lg">
                  {children}
            </Text>
      )
}
