import type { HTMLAttributes } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const textVariants = cva("font-sans", {
  variants: {
    variant: {
      default: "text-sm font-normal text-foreground",
      body: "text-sm font-normal text-foreground",
      title: "text-2xl font-bold tracking-tight text-foreground",
      heading: "text-lg font-bold tracking-tight text-foreground",
      subtitle: "text-base font-normal text-muted-foreground",
      primary: "text-sm font-semibold text-foreground",
      secondary: "text-sm font-normal text-muted-foreground",
      muted: "text-xs font-normal text-muted-foreground",
      caption: "text-xs font-medium text-muted-foreground",
      label: "text-xs font-semibold text-foreground",
      destructive: "text-sm font-medium text-destructive",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

type TextProps = HTMLAttributes<HTMLElement> &
  VariantProps<typeof textVariants> & {
    as?: "p" | "span" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
  };

export function Text({
  as: Element = "p",
  variant,
  className,
  ...props
}: TextProps) {
  return (
    <Element className={cn(textVariants({ variant }), className)} {...props} />
  );
}
