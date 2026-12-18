"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-fit w-fit items-center justify-center border font-sans font-medium focus-visible:ring-2 focus-visible:ring-ring [&>svg]:pointer-events-none [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "border-primary bg-primary text-primary-foreground",
        secondary: "border-border bg-secondary text-secondary-foreground",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground",
        outline: "border-border bg-background text-foreground",
        muted: "border-transparent bg-muted text-muted-foreground",
        thought: "border-violet-200 bg-violet-100 text-violet-900",
        emotion: "border-blue-100 bg-blue-50 text-blue-900",
        reaction: "border-amber-100 bg-amber-50 text-amber-800",
        behavior: "border-green-200 bg-green-50 text-green-800",
        ghost: "border-transparent hover:bg-muted hover:text-muted-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        xs: "min-h-5.5 gap-1 px-1.5 py-0.5 text-xs [&>svg]:size-2.5",
        sm: "min-h-6.5 gap-1.5 px-2.5 py-1 text-xs [&>svg]:size-3",
        md: "min-h-8 gap-1.5 px-3 py-1.5 text-sm [&>svg]:size-3.5",
        lg: "min-h-9 gap-2 px-3.5 py-2 text-sm [&>svg]:size-4",
      },
      rounding: {
        none: "rounded-none",
        xs: "rounded-xs",
        sm: "rounded-sm",
        md: "rounded-md",
        default: "rounded-lg",
        lg: "rounded-lg",
        xl: "rounded-xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "sm",
      rounding: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  size = "sm",
  rounding = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, size, rounding }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
