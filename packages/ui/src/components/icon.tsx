import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { LucideIcon, LucideProps } from "lucide-react";

const iconVariants = cva("pointer-events-none shrink-0 fill-none", {
  variants: {
    size: {
      "2xs": "size-3",
      xs: "size-3.5",
      sm: "size-4",
      md: "size-4.5",
      lg: "size-5",
      xl: "size-6",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

type IconProps = Omit<LucideProps, "size"> &
  VariantProps<typeof iconVariants> & { as: LucideIcon };

export function Icon({ as: Component, size, className, ...props }: IconProps) {
  return (
    <Component
      aria-hidden="true"
      className={cn(iconVariants({ size }), className)}
      {...props}
    />
  );
}
