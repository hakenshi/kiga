"use client";

import { useState, type ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const bannerVariants = cva(
  "relative isolate flex w-full shrink-0 overflow-hidden bg-card bg-linear-[135deg,var(--banner-from),var(--banner-via),var(--banner-to)]",
  {
    variants: {
      size: {
        sm: "h-28",
        md: "h-36",
        lg: "h-44",
        xl: "h-52",
      },
    },
    defaultVariants: { size: "md" },
  },
);

type BannerProps = ComponentProps<"div"> &
  VariantProps<typeof bannerVariants> & {
    src?: string;
    alt?: string;
  };

export function Banner({
  src,
  alt = "",
  size,
  children,
  className,
  ...props
}: BannerProps) {
  const [loadedSrc, setLoadedSrc] = useState("");

  return (
    <div className={cn(bannerVariants({ size }), className)} {...props}>
      {src && (
        <img
          key={src}
          src={src}
          alt={alt}
          className={cn(
            "absolute inset-0 -z-10 size-full object-cover",
            loadedSrc !== src && "opacity-0",
          )}
          onLoad={() => setLoadedSrc(src)}
          onError={() => setLoadedSrc("")}
        />
      )}
      {children}
    </div>
  );
}
