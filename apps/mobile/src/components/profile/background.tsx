import type { PropsWithChildren } from "react";
import { Banner, BannerFallback, BannerImage } from "@/components/ui/banner";
import { selectBannerUrl, useAuthStore } from "@/stores/auth-store";

interface Props extends PropsWithChildren {
  uri?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function ProfileBackground({
  uri,
  size = "md",
  className,
  children,
}: Props) {
  const storedUri = useAuthStore(selectBannerUrl);
  const resolvedUri = uri !== undefined ? uri : storedUri;

  return (
    <Banner size={size} className={className}>
      <BannerFallback />
      <BannerImage source={{ uri: resolvedUri }} />
      {children}
    </Banner>
  );
}
