import { cn } from "cn";
import type { ComponentProps } from "react";

export default function HeroBackground({
  className,
  style,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none size-full bg-current", className)}
      style={{
        maskImage: "url('/hero-bg.svg')",
        WebkitMaskImage: "url('/hero-bg.svg')",
        maskSize: "cover",
        WebkitMaskSize: "cover",
        maskPosition: "center",
        WebkitMaskPosition: "center",
        maskRepeat: "no-repeat",
        WebkitMaskRepeat: "no-repeat",
        ...style,
      }}
      {...props}
    />
  );
}
