import { HStack } from "@/components/ui/hstack";
import { PropsWithChildren } from "react";

export default function ProfileUserShell({ children }: PropsWithChildren) {
  return (
    <HStack space="md" className="px-2 py-4 justify-between w-full">
      {children}
    </HStack>
  );
}
