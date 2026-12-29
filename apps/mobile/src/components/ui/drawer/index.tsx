"use client";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  createModal as createDrawer,
  ModalContext,
} from "@gluestack-ui/core/modal/creator";
import { X, type LucideIcon } from "lucide-react-native";
import React from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import {
  tva,
  useStyleContext,
  withStyleContext,
} from "@gluestack-ui/utils/nativewind-utils";
import { styled } from "nativewind";
import Animated, {
  SlideInLeft,
  SlideInRight,
  SlideInUp,
  SlideInDown,
  SlideOutLeft,
  SlideOutRight,
  SlideOutUp,
  SlideOutDown,
  FadeIn,
  FadeOut,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
  type GestureType,
} from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

const DrawerGestureContext = React.createContext<GestureType | null>(null);

const SCOPE = "MODAL";

const AnimatedPressable = styled(
  Animated.createAnimatedComponent(Pressable) as any,
  {
    className: "style",
  },
) as any;
const AnimatedView = styled(Animated.createAnimatedComponent(View) as any, {
  className: "style",
}) as any;

const UIDrawer: any = createDrawer({
  Root: withStyleContext(View as any, SCOPE),
  Backdrop: AnimatedPressable,
  Content: AnimatedView,
  Body: ScrollView,
  CloseButton: Pressable,
  Footer: View,
  Header: View,
});

const UIDrawerRoot = UIDrawer as any;
const UIDrawerContent = UIDrawer.Content as any;
const UIDrawerHeader = UIDrawer.Header as any;
const UIDrawerBody = UIDrawer.Body as any;
const UIDrawerFooter = UIDrawer.Footer as any;
const UIDrawerCloseButton = UIDrawer.CloseButton as any;

const drawerStyle = tva({
  base: "w-full h-full web:pointer-events-none relative",
  variants: {
    size: {
      auto: "",
      sm: "",
      md: "",
      lg: "",
      full: "",
    },
    anchor: {
      left: "items-start",
      right: "items-end",
      top: "justify-start",
      bottom: "justify-end",
    },
  },
});

const drawerBackdropStyle = tva({
  base: "absolute left-0 top-0 right-0 bottom-0 bg-black/50 web:cursor-default",
});

const drawerContentStyle = tva({
  base: "bg-card p-6 absolute",
  parentVariants: {
    size: {
      auto: "",
      sm: "",
      md: "",
      lg: "",
      full: "",
    },
    anchor: {
      left: "h-full border-r border-border/80",
      right: "h-full border-l border-border/80",
      top: "w-full border-b border-border/80 rounded-b-3xl",
      bottom: "w-full pt-3 border-t border-border/80 rounded-t-3xl",
    },
  },
  parentCompoundVariants: [
    {
      size: "auto",
      anchor: "left",
      class: "w-auto max-w-[85%]",
    },
    {
      size: "auto",
      anchor: "right",
      class: "w-auto max-w-[85%]",
    },
    {
      size: "auto",
      anchor: "top",
      class: "h-auto max-h-[90%]",
    },
    {
      size: "auto",
      anchor: "bottom",
      class: "h-auto max-h-[90%]",
    },
    {
      size: "sm",
      anchor: "left",
      class: "sm:w-1/4 w-2/5",
    },
    {
      size: "sm",
      anchor: "right",
      class: "sm:w-1/4 w-2/5",
    },
    {
      size: "sm",
      anchor: "top",
      class: "h-1/4",
    },
    {
      size: "sm",
      anchor: "bottom",
      class: "h-1/4",
    },
    {
      size: "md",
      anchor: "left",
      class: "w-1/2",
    },
    {
      size: "md",
      anchor: "right",
      class: "w-1/2",
    },
    {
      size: "md",
      anchor: "top",
      class: "h-1/2",
    },
    {
      size: "md",
      anchor: "bottom",
      class: "h-1/2",
    },
    {
      size: "lg",
      anchor: "left",
      class: "w-3/4",
    },
    {
      size: "lg",
      anchor: "right",
      class: "w-3/4",
    },
    {
      size: "lg",
      anchor: "top",
      class: "h-3/4",
    },
    {
      size: "lg",
      anchor: "bottom",
      class: "h-3/4",
    },
    {
      size: "full",
      anchor: "left",
      class: "w-full bg-background rounded-none border-r-0",
    },
    {
      size: "full",
      anchor: "right",
      class: "w-full bg-background rounded-none border-l-0",
    },
    {
      size: "full",
      anchor: "top",
      class: "h-full bg-background rounded-none border-b-0 pt-0 pb-0",
    },
    {
      size: "full",
      anchor: "bottom",
      class: "h-full bg-background rounded-none border-t-0 pt-0 pb-0",
    },
  ],
});

const drawerCloseButtonStyle = tva({
  base: "z-10 w-8 h-8 rounded-full bg-secondary items-center justify-center p-0 active:opacity-75",
  parentVariants: {
    size: {
      auto: "",
      sm: "",
      md: "",
      lg: "",
      full: "w-10 h-10",
    },
  },
});

const drawerHeaderStyle = tva({
  base: "flex-row items-center justify-between gap-3 pb-3 border-b border-border/85",
  parentVariants: {
    size: {
      auto: "",
      sm: "",
      md: "",
      lg: "",
      full: "pb-4 border-b-0 justify-start",
    },
  },
});

const drawerBodyStyle = tva({
  base: "mt-3 mb-0 shrink",
  parentVariants: {
    size: {
      auto: "",
      sm: "",
      md: "",
      lg: "",
      full: "flex-1 mt-2 mb-2",
    },
  },
});

const drawerFooterStyle = tva({
  base: "w-full pt-2 gap-2",
});

const drawerItemStyle = tva({
  base: "w-full flex-row items-center gap-3 px-3.5 py-3 rounded-2xl active:opacity-80",
  variants: {
    variant: {
      default: "",
      destructive: "bg-destructive/10 border-destructive/30",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

const drawerItemIconStyle = tva({
  base: "w-9 h-9 rounded-xl  items-center justify-center shrink-0",
  variants: {
    variant: {
      default: "",
      destructive: "",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

function isPrimitiveChild(node: React.ReactNode): boolean {
  if (typeof node === "string" || typeof node === "number") return true;
  if (Array.isArray(node)) {
    return (
      node.length > 0 &&
      node.every(
        (child) =>
          typeof child === "string" ||
          typeof child === "number" ||
          child === null ||
          child === undefined ||
          typeof child === "boolean",
      )
    );
  }
  return false;
}

type IDrawerProps = React.ComponentProps<typeof View> &
  VariantProps<typeof drawerStyle> & {
    className?: string;
    isOpen?: boolean;
    onClose?: () => void;
    children?: React.ReactNode;
  };

type IDrawerBackdropProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof drawerBackdropStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerContentProps = React.ComponentProps<typeof View> &
  VariantProps<typeof drawerContentStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerHeaderProps = React.ComponentProps<typeof View> &
  VariantProps<typeof drawerHeaderStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerBodyProps = React.ComponentProps<typeof ScrollView> &
  VariantProps<typeof drawerBodyStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerFooterProps = React.ComponentProps<typeof View> &
  VariantProps<typeof drawerFooterStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerCloseButtonProps = React.ComponentProps<typeof Pressable> &
  VariantProps<typeof drawerCloseButtonStyle> & {
    className?: string;
    children?: React.ReactNode;
  };

type IDrawerItemProps = React.PropsWithChildren<
  Omit<React.ComponentPropsWithoutRef<typeof Pressable>, "children"> &
  VariantProps<typeof drawerItemStyle> & {
    icon?: LucideIcon | React.ReactElement;
    description?: string;
    className?: string;
  }
>;

const Drawer = React.forwardRef<any, IDrawerProps>(function Drawer(
  { className, size = "auto", anchor = "bottom", style, children, ...props },
  ref,
) {
  return (
    <UIDrawerRoot
      ref={ref}
      {...props}
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, style]}
      className={drawerStyle({ size, anchor, class: className })}
      context={{ size, anchor }}
    >
      <DrawerBackdrop />
      {children}
    </UIDrawerRoot>
  );
});

const DrawerBackdrop = React.forwardRef<any, IDrawerBackdropProps>(
  function DrawerBackdrop({ className, style, ...props }, ref) {
    const { closeOnOverlayClick, handleClose } = React.useContext(ModalContext);

    return (
      <Animated.View
        ref={ref}
        entering={FadeIn.duration(200).easing(Easing.in(Easing.cubic))}
        exiting={FadeOut.duration(150)}
        className={className}
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: "rgba(0, 0, 0, 0.5)" },
          style as any,
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => {
            if (closeOnOverlayClick) {
              handleClose();
            }
          }}
          {...props}
        />
      </Animated.View>
    );
  },
);

const DrawerContent = React.forwardRef<any, IDrawerContentProps>(
  function DrawerContent({ className, style, children, ...props }, ref) {
    const { size: parentSize, anchor: parentAnchor } = useStyleContext(SCOPE);
    const { handleClose } = React.useContext(ModalContext);
    const { top, bottom } = useSafeAreaInsets();
    const isBottom = parentAnchor === "bottom";
    const isFull = parentSize === "full";
    const translateY = useSharedValue(0);

    const panGesture = React.useMemo(() => {
      if (!isBottom) return null;
      return Gesture.Pan()
        .activeOffsetY(8)
        .failOffsetX([-20, 20])
        .onUpdate((e) => {
          translateY.set(Math.max(0, e.translationY));
        })
        .onEnd((e) => {
          if (e.translationY > 100 || e.velocityY > 700) {
            translateY.set(
              withTiming(600, { duration: 160 }, (finished) => {
                if (finished) {
                  scheduleOnRN(handleClose);
                }
              }),
            );
          } else {
            translateY.set(withSpring(0, { damping: 24, stiffness: 320 }));
          }
        });
    }, [isBottom, handleClose, translateY]);

    const dragStyle = useAnimatedStyle(() => ({
      transform: [{ translateY: translateY.get() }],
    }));

    const insetStyle = isBottom
      ? isFull
        ? { paddingTop: top + 12, paddingBottom: bottom + 16 }
        : { paddingBottom: Math.max(bottom, 16) + 8 }
      : undefined;

    // Calculate positioning classes
    const customClass =
      parentAnchor === "left" || parentAnchor === "right"
        ? `top-0 ${parentAnchor === "left" ? "left-0" : "right-0"}`
        : `left-0 ${parentAnchor === "top" ? "top-0" : "bottom-0"}`;

    // Select entering and exiting animations based on anchor
    const enteringAnimation =
      parentAnchor === "left"
        ? SlideInLeft.duration(200).easing(Easing.in(Easing.cubic))
        : parentAnchor === "right"
          ? SlideInRight.duration(200)
          : parentAnchor === "top"
            ? SlideInUp.duration(200)
            : SlideInDown.duration(200);

    const exitingAnimation =
      parentAnchor === "left"
        ? SlideOutLeft.duration(200)
        : parentAnchor === "right"
          ? SlideOutRight.duration(200)
          : parentAnchor === "top"
            ? SlideOutUp.duration(200)
            : SlideOutDown.duration(200);

    const content = (
      <UIDrawerContent
        ref={ref}
        entering={enteringAnimation}
        exiting={exitingAnimation}
        {...props}
        style={[insetStyle, style]}
        className={drawerContentStyle({
          parentVariants: {
            size: parentSize,
            anchor: parentAnchor,
          },
          class: `${className || ""} ${customClass}`,
        })}
        pointerEvents="auto"
      >
        {isBottom && panGesture ? (
          <GestureHandlerRootView
            style={{
              flexShrink: 1,
              width: "100%",
              flex: isFull ? 1 : undefined,
            }}
          >
            {!isFull && (
              <GestureDetector gesture={panGesture}>
                <View className="w-full items-center pt-3 pb-3 -mt-3">
                  <View className="w-10 h-1 rounded-full bg-border" />
                </View>
              </GestureDetector>
            )}
            <DrawerGestureContext.Provider value={panGesture}>
              {children}
            </DrawerGestureContext.Provider>
          </GestureHandlerRootView>
        ) : (
          children
        )}
      </UIDrawerContent>
    );

    if (!isBottom) return content;

    return (
      <Animated.View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, dragStyle]}
      >
        {content}
      </Animated.View>
    );
  },
);

const DrawerHeader = React.forwardRef<any, IDrawerHeaderProps>(
  function DrawerHeader({ className, ...props }, ref) {
    const { size: parentSize } = useStyleContext(SCOPE);
    const panGesture = React.useContext(DrawerGestureContext);
    const header = (
      <UIDrawerHeader
        ref={ref}
        {...props}
        className={drawerHeaderStyle({
          parentVariants: { size: parentSize },
          class: className,
        })}
      />
    );

    if (panGesture) {
      return <GestureDetector gesture={panGesture}>{header}</GestureDetector>;
    }

    return header;
  },
);

const DrawerBody = React.forwardRef<any, IDrawerBodyProps>(function DrawerBody(
  {
    className,
    contentContainerStyle,
    showsVerticalScrollIndicator = false,
    ...props
  },
  ref,
) {
  const { size: parentSize } = useStyleContext(SCOPE);
  const defaultContentStyle =
    parentSize === "full" ? undefined : { gap: 8 };

  return (
    <UIDrawerBody
      ref={ref}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      contentContainerStyle={[defaultContentStyle, contentContainerStyle]}
      {...props}
      className={drawerBodyStyle({
        parentVariants: { size: parentSize },
        class: className,
      })}
    />
  );
});

const DrawerFooter = React.forwardRef<any, IDrawerFooterProps>(
  function DrawerFooter({ className, ...props }, ref) {
    return (
      <UIDrawerFooter
        ref={ref}
        {...props}
        className={drawerFooterStyle({
          class: className,
        })}
      />
    );
  },
);

const DrawerCloseButton = React.forwardRef<any, IDrawerCloseButtonProps>(
  function DrawerCloseButton(
    { className, children, accessibilityLabel = "Fechar", ...props },
    ref,
  ) {
    const { size: parentSize } = useStyleContext(SCOPE);
    const colors = useThemeColors();
    const isFull = parentSize === "full";

    return (
      <UIDrawerCloseButton
        ref={ref}
        accessibilityLabel={accessibilityLabel}
        {...props}
        className={drawerCloseButtonStyle({
          parentVariants: { size: parentSize },
          class: className,
        })}
      >
        {children ?? (
          <X
            size={isFull ? 18 : 16}
            color={isFull ? colors.foreground : colors.mutedForeground}
          />
        )}
      </UIDrawerCloseButton>
    );
  },
);

const DrawerItem = React.forwardRef<
  React.ComponentRef<typeof Pressable>,
  IDrawerItemProps
>(function DrawerItem(
  {
    icon,
    description,
    variant = "default",
    disabled,
    className,
    children,
    ...props
  },
  ref,
) {
  const colors = useThemeColors();
  const isDestructive = variant === "destructive";
  const iconColor = isDestructive
    ? colors.destructive
    : colors.secondaryForeground;

  const renderIcon = () => {
    if (!icon) return null;
    if (React.isValidElement(icon)) return icon;
    const IconComponent = icon as LucideIcon;
    return <IconComponent size={17} color={iconColor} />;
  };

  return (
    <Pressable
      ref={ref}
      disabled={disabled}
      accessibilityRole="button"
      {...props}
      className={drawerItemStyle({
        variant,
        class: `${className ?? ""}`,
      })}
    >
      {icon !== undefined && (
        <View className={drawerItemIconStyle({ variant })}>{renderIcon()}</View>
      )}
      <VStack className="flex-1">
        {isPrimitiveChild(children) ? (
          <Text
            variant={isDestructive ? "destructive" : "primary"}
            weight="semibold"
          >
            {children}
          </Text>
        ) : (
          children
        )}
        {description !== undefined && (
          <Text variant="muted">{description}</Text>
        )}
      </VStack>
    </Pressable>
  );
});

Drawer.displayName = "Drawer";
DrawerBackdrop.displayName = "DrawerBackdrop";
DrawerContent.displayName = "DrawerContent";
DrawerHeader.displayName = "DrawerHeader";
DrawerBody.displayName = "DrawerBody";
DrawerFooter.displayName = "DrawerFooter";
DrawerCloseButton.displayName = "DrawerCloseButton";
DrawerItem.displayName = "DrawerItem";

export {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerItem,
};
