import { VStack } from "@/components/ui/vstack";
import React, { PropsWithChildren } from "react";
import { ScrollView } from "react-native";
import AuthHeader, { AuthSubtitle, AuthTitle } from "./auth-pages-header";

export interface AuthPagesShellProps extends PropsWithChildren {
  className?: string;
}

export default function AuthPagesShell({
  children,
  className = "flex-1 px-5 pt-4 pb-6",
}: AuthPagesShellProps) {
  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{ flexGrow: 1 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <VStack className={className} space="xl">
        {children}
      </VStack>
    </ScrollView>
  );
}

AuthPagesShell.Header = AuthHeader;
AuthPagesShell.Title = AuthTitle;
AuthPagesShell.Subtitle = AuthSubtitle;
