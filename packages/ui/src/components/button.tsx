import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const buttonVariants = cva(
  "group/button inline-flex h-fit shrink-0 cursor-pointer items-center justify-center font-sans font-semibold whitespace-nowrap transition-colors select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/90",
        outline:
          "border border-border bg-background text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground",
        secondary:
          "border border-border bg-secondary text-secondary-foreground hover:bg-secondary/80 active:bg-secondary/80",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground active:bg-accent active:text-accent-foreground",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 active:bg-destructive/90 focus-visible:ring-destructive/20",
        tertiary:
          "bg-muted text-muted-foreground hover:bg-muted/80 active:bg-muted/80",
        navigation:
          "bg-secondary text-foreground hover:bg-accent active:bg-accent",
        link: "text-primary underline-offset-4 hover:underline active:underline",
      },
      size: {
        xs: "min-h-7 gap-1 px-2.5 py-1 text-xs [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-8 gap-1.5 px-3.5 py-1.5 text-xs [&_svg:not([class*='size-'])]:size-3.5",
        md: "min-h-10 gap-2 px-4 py-2 text-sm",
        default: "min-h-12 gap-2 px-6 py-2.5 text-sm",
        lg: "min-h-12 gap-2.5 px-8 py-3 text-base [&_svg:not([class*='size-'])]:size-5",
        icon: "min-h-9 min-w-9 p-0 text-sm",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-9",
      },
      rounding: {
        none: "rounded-none",
        xs: "rounded-xs",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        "2xl": "rounded-2xl",
        "3xl": "rounded-3xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      rounding: "xl",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  rounding = "xl",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, rounding }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
