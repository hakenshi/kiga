import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";
import ProfileBackground from "./background";

export default function ProfileShell({ children }: PropsWithChildren) {
  return (
    <VStack className="bg-white w-full">
      <ProfileBackground />
      {children}
    </VStack>
  );
}
