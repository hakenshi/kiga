import type { PropsWithChildren } from "react";
import { Banner, BannerFallback, BannerImage } from "@/components/ui/banner";
import type { BannerColor } from "@/lib/db/schema";
import {
  BANNER_TONE_GRADIENTS,
  selectBannerColor,
  selectBannerUrl,
  useAuthStore,
} from "@/stores/auth-store";

interface Props extends PropsWithChildren {
  uri?: string;
  color?: BannerColor;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export default function ProfileBackground({
  uri,
  color,
  size = "md",
  className,
  children,
}: Props) {
  const storedUri = useAuthStore(selectBannerUrl);
  const storedColor = useAuthStore(selectBannerColor);

  const resolvedUri = uri !== undefined ? uri : storedUri;
  const resolvedColor = color ?? storedColor;

  return (
    <Banner size={size} className={className}>
      <BannerFallback colors={BANNER_TONE_GRADIENTS[resolvedColor]} />
      <BannerImage source={{ uri: resolvedUri }} />
      {children}
    </Banner>
  );
}
