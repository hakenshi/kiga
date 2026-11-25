import { PropsWithChildren } from "react";
import { VStack } from "../ui/vstack";
import ProfileBackground from "./background";
import { HStack } from "../ui/hstack";

export default function ProfileShell({ children }: PropsWithChildren) {
  return (
    <VStack className="bg-white flex-1">
      <ProfileBackground />
      {children}
    </VStack >
  )
}
