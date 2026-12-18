import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";

interface Props extends PropsWithChildren {
  className?: string;
}
export default function SettingsContent({ children, className }: Props) {
  return (
    <VStack className={`${className ?? ""} bg-card px-4 py-3`} space="md">
      {children}
    </VStack>
  );
}
