import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";
import ProfileBackground from "./background";

export default function ProfileShell({ children }: PropsWithChildren) {
  return (
    <VStack className="bg-card w-full">
      <ProfileBackground />
      {children}
    </VStack>
  );
}
