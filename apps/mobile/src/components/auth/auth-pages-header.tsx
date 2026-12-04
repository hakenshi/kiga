import { Text, type ITextProps } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import React, { PropsWithChildren } from "react";

export interface AuthHeaderProps extends PropsWithChildren {
  className?: string;
}

export function AuthHeader({ children, className }: AuthHeaderProps) {
  return (
    <VStack space="md" className={className}>
      {children}
    </VStack>
  );
}

export interface AuthTitleProps extends PropsWithChildren, ITextProps {
  className?: string;
}

export function AuthTitle({
  children,
  className,
  ...props
}: AuthTitleProps) {
  return (
    <Text variant="title" className={className} {...props}>
      {children}
    </Text>
  );
}

export interface AuthSubtitleProps extends PropsWithChildren, ITextProps {
  className?: string;
}

export function AuthSubtitle({
  children,
  className,
  ...props
}: AuthSubtitleProps) {
  return (
    <Text variant="subtitle" className={className} {...props}>
      {children}
    </Text>
  );
}

AuthHeader.Title = AuthTitle;
AuthHeader.Subtitle = AuthSubtitle;

export {
  AuthHeader as AuthPagesHeader,
  AuthTitle as AuthPagesTitle,
  AuthSubtitle as AuthPagesSubtitle,
};

export default AuthHeader;
