"use client";

import {
  tva,
  useStyleContext,
  withStyleContext,
} from "@gluestack-ui/utils/nativewind-utils";
import React from "react";
import { Text } from "@/components/ui/text";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type LayoutRectangle,
} from "react-native";
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Icon } from "../icon";
import { TabsAnimatedIndicator } from "./TabsAnimatedIndicator";
import { tabsAnimationConfig } from "./animation-config";

const SCOPE = "TABS";
const TRIGGER_SCOPE = "TABS_TRIGGER";
const UNDERLINE_LENGTH = 32;

const Root = withStyleContext(View, SCOPE) as React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof View> & {
    context?: Record<string, unknown>;
  } & React.RefAttributes<View>
>;

const Trigger = withStyleContext(
  Pressable,
  TRIGGER_SCOPE,
) as React.ForwardRefExoticComponent<
  React.ComponentPropsWithoutRef<typeof Pressable> & {
    context?: Record<string, unknown>;
  } & React.RefAttributes<View>
>;

const tabsStyle = tva({ base: "w-full gap-2" });

const tabsListStyle = tva({
  base: "relative",
  variants: {
    orientation: {
      horizontal: "flex-row",
      vertical: "flex-col",
    },
  },
  parentVariants: {
    variant: {
      underlined: "bg-background",
      filled: "rounded-lg bg-muted p-1",
    },
  },
});

const tabsTriggerStyle = tva({
  base: "relative z-10 min-h-11 flex-row items-center justify-center gap-1.5 px-2.5 py-2.5 web:cursor-pointer web:outline-none web:focus-visible:ring-2 web:focus-visible:ring-ring active:opacity-70",
  variants: {
    stretch: { true: "flex-1", false: "shrink-0" },
    disabled: { true: "opacity-40 web:cursor-default" },
  },
  parentVariants: {
    variant: {
      underlined: "",
      filled: "rounded-md",
    },
  },
});

const tabsTriggerTextStyle = tva({
  base: "text-xs web:select-none",
  parentVariants: {
    selected: {
      true: "font-semibold text-foreground",
      false: "font-medium text-muted-foreground",
    },
  },
});

const tabsTriggerIconStyle = tva({
  base: "fill-none shrink-0",
  parentVariants: {
    selected: {
      true: "text-foreground",
      false: "text-muted-foreground",
    },
  },
});

const tabsContentStyle = tva({ base: "w-full" });
const tabsContentWrapperStyle = tva({ base: "relative overflow-hidden" });

const tabsIndicatorStyle = tva({
  parentVariants: {
    variant: {
      underlined: "rounded-full bg-foreground",
      filled: "rounded-md bg-background",
    },
  },
});

type TabsProps = React.ComponentPropsWithRef<typeof View> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: "underlined" | "filled";
  orientation?: "horizontal" | "vertical";
  activationMode?: "automatic" | "manual";
  disabled?: boolean;
};

type TabsContextValue = {
  selectedValue: string;
  selectValue: (value: string) => void;
  orientation: "horizontal" | "vertical";
  activationMode: "automatic" | "manual";
  disabled: boolean;
  id: string;
};

type TabsListContextValue = {
  layouts: Map<string, LayoutRectangle>;
  scrollable: boolean;
  registerLayout: (value: string, layout: LayoutRectangle) => void;
  unregisterTrigger: (value: string) => void;
};

const TabsContext = React.createContext<TabsContextValue | null>(null);
const TabsListContext = React.createContext<TabsListContextValue | null>(null);

function useTabsContext() {
  const context = React.use(TabsContext);
  if (!context) throw new Error("Use os componentes de abas dentro de Tabs.");
  return context;
}

function useTabsListContext() {
  const context = React.use(TabsListContext);
  if (!context)
    throw new Error("Use os botões e o indicador dentro de TabsList.");
  return context;
}

function Tabs({
  ref,
  value,
  defaultValue = "",
  onValueChange,
  variant = "underlined",
  orientation = "horizontal",
  activationMode = "automatic",
  disabled = false,
  className,
  children,
  ...props
}: TabsProps) {
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const selectedValue = value ?? internalValue;
  const id = React.useId();

  const selectValue = React.useCallback(
    (nextValue: string) => {
      if (disabled || nextValue === selectedValue) return;
      if (value === undefined) setInternalValue(nextValue);
      onValueChange?.(nextValue);
    },
    [disabled, selectedValue, value, onValueChange],
  );

  const context = React.useMemo(
    () => ({
      selectedValue,
      selectValue,
      orientation,
      activationMode,
      disabled,
      id,
    }),
    [selectedValue, selectValue, orientation, activationMode, disabled, id],
  );

  return (
    <TabsContext value={context}>
      <Root
        {...props}
        ref={ref}
        context={{ variant }}
        className={tabsStyle({ class: className })}
      >
        {children}
      </Root>
    </TabsContext>
  );
}

type TabsListProps = React.ComponentPropsWithRef<typeof View> & {
  scrollable?: boolean;
  snapToCenter?: boolean;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
};

function TabsList({
  ref,
  className,
  children,
  scrollable = false,
  snapToCenter = true,
  onKeyDown,
  ...props
}: TabsListProps) {
  const { selectedValue, orientation } = useTabsContext();
  const { variant } = useStyleContext(SCOPE);
  const [layouts, setLayouts] = React.useState(
    new Map<string, LayoutRectangle>(),
  );
  const [viewportLength, setViewportLength] = React.useState(0);
  const [contentLength, setContentLength] = React.useState(0);
  const scrollRef = React.useRef<ScrollView>(null);
  const scrollOffset = React.useRef(0);
  const horizontal = orientation === "horizontal";

  const registerLayout = React.useCallback<
    TabsListContextValue["registerLayout"]
  >((value, layout) => {
    setLayouts((previous) => {
      const current = previous.get(value);
      if (
        current?.x === layout.x &&
        current.y === layout.y &&
        current.width === layout.width &&
        current.height === layout.height
      ) {
        return previous;
      }
      return new Map(previous).set(value, layout);
    });
  }, []);

  const unregisterTrigger = React.useCallback((value: string) => {
    setLayouts((previous) => {
      if (!previous.has(value)) return previous;
      const next = new Map(previous);
      next.delete(value);
      return next;
    });
  }, []);

  const selectedLayout = layouts.get(selectedValue);

  React.useEffect(() => {
    if (!scrollable || !selectedLayout || viewportLength === 0) return;

    const start = horizontal ? selectedLayout.x : selectedLayout.y;
    const length = horizontal ? selectedLayout.width : selectedLayout.height;
    const offset = snapToCenter
      ? start + (length - viewportLength) / 2
      : Math.min(
          start,
          Math.max(scrollOffset.current, start + length - viewportLength),
        );
    const nextOffset = Math.max(
      0,
      Math.min(offset, contentLength - viewportLength),
    );

    scrollRef.current?.scrollTo(
      horizontal
        ? { x: nextOffset, animated: true }
        : { y: nextOffset, animated: true },
    );
  }, [
    scrollable,
    selectedLayout,
    viewportLength,
    contentLength,
    horizontal,
    snapToCenter,
  ]);

  const context = React.useMemo(
    () => ({ layouts, scrollable, registerLayout, unregisterTrigger }),
    [layouts, scrollable, registerLayout, unregisterTrigger],
  );

  const handleKeyDown: React.KeyboardEventHandler<HTMLElement> = (event) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;

    const previousKey = horizontal ? "ArrowLeft" : "ArrowUp";
    const nextKey = horizontal ? "ArrowRight" : "ArrowDown";
    if (![previousKey, nextKey, "Home", "End"].includes(event.key)) return;

    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>(
        '[role="tab"]:not([aria-disabled="true"])',
      ),
    );
    const index = triggers.findIndex((trigger) =>
      trigger.contains(event.target as Node),
    );
    if (index === -1) return;

    const nextIndex =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? triggers.length - 1
          : (index + (event.key === nextKey ? 1 : -1) + triggers.length) %
            triggers.length;

    event.preventDefault();
    triggers[nextIndex]?.focus();
  };

  return (
    <TabsListContext value={context}>
      <View
        {...props}
        {...(Platform.OS === "web" ? { onKeyDown: handleKeyDown } : {})}
        ref={ref}
        role="tablist"
        aria-orientation={orientation}
        className={tabsListStyle({
          orientation,
          parentVariants: { variant },
          class: className,
        })}
      >
        {scrollable ? (
          <ScrollView
            ref={scrollRef}
            horizontal={horizontal}
            style={styles.scroll}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            onLayout={({ nativeEvent: { layout } }) =>
              setViewportLength(horizontal ? layout.width : layout.height)
            }
            onContentSizeChange={(width, height) =>
              setContentLength(horizontal ? width : height)
            }
            onScroll={({ nativeEvent }) => {
              scrollOffset.current = horizontal
                ? nativeEvent.contentOffset.x
                : nativeEvent.contentOffset.y;
            }}
            scrollEventThrottle={16}
          >
            <View
              className={horizontal ? "relative flex-row" : "relative flex-col"}
            >
              {children}
            </View>
          </ScrollView>
        ) : (
          children
        )}
      </View>
    </TabsListContext>
  );
}

type TabsTriggerProps = Omit<
  React.ComponentPropsWithRef<typeof Pressable>,
  "children"
> & {
  value: string;
  children: React.ReactNode;
};

function TabsTrigger({
  ref,
  value,
  disabled = false,
  className,
  children,
  onPress,
  onFocus,
  onLayout,
  ...props
}: TabsTriggerProps) {
  const tabs = useTabsContext();
  const { scrollable, registerLayout, unregisterTrigger } =
    useTabsListContext();
  const { variant } = useStyleContext(SCOPE);
  const selected = tabs.selectedValue === value;
  const isDisabled = disabled || tabs.disabled;

  React.useEffect(
    () => () => unregisterTrigger(value),
    [value, unregisterTrigger],
  );

  return (
    <Trigger
      {...props}
      ref={ref}
      role="tab"
      id={`${tabs.id}-tab-${value}`}
      aria-controls={`${tabs.id}-panel-${value}`}
      accessibilityState={{
        ...props.accessibilityState,
        selected,
        disabled: isDisabled,
      }}
      aria-selected={selected}
      aria-disabled={isDisabled}
      tabIndex={selected && !isDisabled ? 0 : -1}
      disabled={isDisabled}
      context={{ selected }}
      className={tabsTriggerStyle({
        parentVariants: { variant },
        stretch: !scrollable && tabs.orientation === "horizontal",
        disabled: isDisabled,
        class: className,
      })}
      onPress={(event) => {
        onPress?.(event);
        if (!event.defaultPrevented && !isDisabled) tabs.selectValue(value);
      }}
      onFocus={(event) => {
        onFocus?.(event);
        if (
          !event.defaultPrevented &&
          !isDisabled &&
          tabs.activationMode === "automatic"
        ) {
          tabs.selectValue(value);
        }
      }}
      onLayout={(event) => {
        registerLayout(value, event.nativeEvent.layout);
        onLayout?.(event);
      }}
    >
      {children}
    </Trigger>
  );
}

function TabsTriggerText({
  ref,
  className,
  ...props
}: React.ComponentPropsWithRef<typeof Text>) {
  const { selected } = useStyleContext(TRIGGER_SCOPE);

  return (
    <Text
      {...props}
      ref={ref}
      className={tabsTriggerTextStyle({
        parentVariants: { selected },
        class: className,
      })}
    />
  );
}

function TabsTriggerIcon({
  className,
  size = "sm",
  ...props
}: React.ComponentPropsWithRef<typeof Icon>) {
  const { selected } = useStyleContext(TRIGGER_SCOPE);

  return (
    <Icon
      {...props}
      size={size}
      className={tabsTriggerIconStyle({
        parentVariants: { selected },
        class: className,
      })}
    />
  );
}

type TabsContentProps = React.ComponentPropsWithRef<typeof View> & {
  value: string;
  forceMount?: boolean;
};

function TabsContent({
  ref,
  value,
  forceMount = false,
  className,
  style,
  ...props
}: TabsContentProps) {
  const { selectedValue, id } = useTabsContext();
  const selected = value === selectedValue;
  if (!selected && !forceMount) return null;

  return (
    <View
      {...props}
      ref={ref}
      role="tabpanel"
      id={`${id}-panel-${value}`}
      aria-labelledby={`${id}-tab-${value}`}
      aria-hidden={!selected}
      accessibilityElementsHidden={!selected}
      importantForAccessibility={selected ? "auto" : "no-hide-descendants"}
      className={tabsContentStyle({ class: className })}
      style={[style, !selected && styles.hidden]}
    />
  );
}

function TabsContentWrapper({
  ref,
  className,
  style,
  children,
  ...props
}: React.ComponentPropsWithRef<typeof View>) {
  const height = useSharedValue(0);
  const measured = React.useRef(false);
  const animatedStyle = useAnimatedStyle(() => ({ height: height.get() }));

  return (
    <Animated.View
      {...props}
      ref={ref}
      className={tabsContentWrapperStyle({ class: className })}
      style={[animatedStyle, style]}
    >
      <View
        style={styles.contentMeasure}
        onLayout={(event) => {
          const nextHeight = event.nativeEvent.layout.height;
          height.set(
            measured.current
              ? withTiming(nextHeight, {
                  duration: tabsAnimationConfig.contentDuration,
                  reduceMotion: ReduceMotion.System,
                })
              : nextHeight,
          );
          measured.current = true;
        }}
      >
        {children}
      </View>
    </Animated.View>
  );
}

function TabsIndicator({
  className,
  ...props
}: React.ComponentPropsWithRef<typeof View>) {
  const { selectedValue, orientation } = useTabsContext();
  const { layouts } = useTabsListContext();
  const { variant } = useStyleContext(SCOPE);
  const trigger = layouts.get(selectedValue);
  if (!trigger) return null;

  const layout =
    variant === "underlined"
      ? orientation === "horizontal"
        ? {
            x: trigger.x + (trigger.width - UNDERLINE_LENGTH) / 2,
            y: trigger.y + trigger.height - 2,
            width: UNDERLINE_LENGTH,
            height: 2,
          }
        : {
            x: trigger.x + trigger.width - 2,
            y: trigger.y + (trigger.height - UNDERLINE_LENGTH) / 2,
            width: 2,
            height: UNDERLINE_LENGTH,
          }
      : trigger;
  if (layout.width <= 0 || layout.height <= 0) return null;

  return (
    <TabsAnimatedIndicator
      {...props}
      layout={layout}
      className={tabsIndicatorStyle({
        parentVariants: { variant },
        class: className,
      })}
    />
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
  hidden: { display: "none" },
  contentMeasure: { position: "absolute", top: 0, left: 0, right: 0 },
});

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsTriggerText,
  TabsTriggerIcon,
  TabsContent,
  TabsContentWrapper,
  TabsIndicator,
};
