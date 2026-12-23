import { cn } from "cn";
import type { ComponentProps } from "react";
import "./hero-background.css";

export default function HeroBackground({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "hero-background pointer-events-none size-full bg-current",
        className,
      )}
      {...props}
    />
  );
}
