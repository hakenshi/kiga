"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "cn";

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-3", className)}
      {...props}
    />
  );
}

function RadioGroupItem({
  className,
  size = "md",
  ...props
}: RadioPrimitive.Root.Props & { size?: "sm" | "md" | "lg" }) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      data-size={size}
      className={cn(
        "group/radio peer relative inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-[size=sm]:size-4 data-[size=lg]:size-6",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-3 rounded-full bg-primary group-data-[size=sm]/radio:size-[9px] group-data-[size=lg]/radio:size-4"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
