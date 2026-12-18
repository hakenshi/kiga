"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "cn";

function Switch({
  className,
  size = "md",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "md" | "lg";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full border border-transparent bg-input px-0.5 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive data-checked:bg-primary data-disabled:cursor-not-allowed data-disabled:opacity-40 data-[size=sm]:h-4.5 data-[size=sm]:w-7.5 data-[size=lg]:h-7.5 data-[size=lg]:w-12.5",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4.5 rounded-full bg-white transition-transform data-checked:translate-x-4 data-checked:bg-primary-foreground rtl:data-checked:-translate-x-4 group-data-[size=sm]/switch:size-3.5 group-data-[size=sm]/switch:data-checked:translate-x-2.5 group-data-[size=sm]/switch:rtl:data-checked:-translate-x-2.5 group-data-[size=lg]/switch:size-6 group-data-[size=lg]/switch:data-checked:translate-x-5 group-data-[size=lg]/switch:rtl:data-checked:-translate-x-5"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
