import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const stackVariants = cva("flex min-h-0 min-w-0 items-stretch", {
  variants: {
    space: {
      xs: "gap-1",
      sm: "gap-2",
      md: "gap-3",
      lg: "gap-4",
      xl: "gap-5",
      "2xl": "gap-6",
      "3xl": "gap-7",
      "4xl": "gap-8",
    },
  },
});

type StackProps = ComponentProps<"div"> &
  VariantProps<typeof stackVariants> & { reversed?: boolean };

export function HStack({ className, space, reversed, ...props }: StackProps) {
  return (
    <div
      className={cn(
        stackVariants({ space }),
        reversed ? "flex-row-reverse" : "flex-row",
        className,
      )}
      {...props}
    />
  );
}

export function VStack({ className, space, reversed, ...props }: StackProps) {
  return (
    <div
      className={cn(
        stackVariants({ space }),
        reversed ? "flex-col-reverse" : "flex-col",
        className,
      )}
      {...props}
    />
  );
}
