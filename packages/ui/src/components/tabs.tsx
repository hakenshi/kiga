"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "group/tabs flex w-full gap-2 data-horizontal:flex-col",
        className,
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex text-muted-foreground group-data-vertical/tabs:flex-col",
  {
    variants: {
      variant: {
        underlined: "bg-background",
        filled: "rounded-lg bg-muted p-1",
      },
    },
    defaultVariants: {
      variant: "underlined",
    },
  },
);

function TabsList({
  className,
  children,
  variant = "underlined",
  activateOnFocus = true,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      activateOnFocus={activateOnFocus}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        className={cn(
          "pointer-events-none absolute motion-safe:transition-[left,top,width,height] motion-safe:duration-200",
          variant === "filled"
            ? "top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-md bg-background"
            : "rounded-full bg-foreground group-data-horizontal/tabs:bottom-0 group-data-horizontal/tabs:left-[calc(var(--active-tab-left)+var(--active-tab-width)/2)] group-data-horizontal/tabs:h-0.5 group-data-horizontal/tabs:w-8 group-data-horizontal/tabs:-translate-x-1/2 group-data-vertical/tabs:top-[calc(var(--active-tab-top)+var(--active-tab-height)/2)] group-data-vertical/tabs:right-0 group-data-vertical/tabs:h-8 group-data-vertical/tabs:w-0.5 group-data-vertical/tabs:-translate-y-1/2",
        )}
      />
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative z-10 inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 px-2.5 py-2.5 text-xs font-medium whitespace-nowrap text-muted-foreground select-none outline-none focus-visible:ring-2 focus-visible:ring-ring active:opacity-70 data-active:font-semibold data-active:text-foreground data-disabled:cursor-not-allowed data-disabled:opacity-40 group-data-[variant=filled]/tabs-list:rounded-md group-data-vertical/tabs:justify-start [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 text-sm focus-visible:outline-ring",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
