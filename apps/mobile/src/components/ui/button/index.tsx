"use client";
import { useThemeColors } from "@/components/theme/theme-provider";
import { createButton } from "@gluestack-ui/core/button/creator";
import { UIIcon } from "@gluestack-ui/core/icon/creator";
import {
  tva,
  useStyleContext,
  withStyleContext,
  type VariantProps,
} from "@gluestack-ui/utils/nativewind-utils";
import { styled } from "nativewind";
import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
const SCOPE = "BUTTON";
const Root = withStyleContext(Pressable, SCOPE);
const StyledUIIcon = styled(UIIcon, {
  className: "style",
});
const UIButton = createButton({
  Root: Root,
  Text,
  Group: View,
  Spinner: ActivityIndicator,
  Icon: StyledUIIcon,
});
const buttonStyle = tva({
  base: "flex-row items-center justify-center data-[focus-visible=true]:web:outline-none data-[focus-visible=true]:web:ring-2 data-[disabled=true]:opacity-40 gap-2 h-fit",
  variants: {
    variant: {
      default:
        "bg-primary data-[hover=true]:bg-primary/90 data-[active=true]:bg-primary/90",
      secondary:
        "border border-border bg-secondary text-secondary-foreground data-[hover=true]:bg-secondary/80 data-[active=true]:bg-secondary/80",
      outline:
        "border border-border bg-background data-[hover=true]:bg-accent data-[active=true]:bg-accent",
      ghost: "data-[hover=true]:bg-accent data-[active=true]:bg-accent",
      destructive:
        "bg-destructive data-[hover=true]:bg-destructive/90 data-[active=true]:bg-destructive/90 focus-visible:ring-destructive/20",
      tertiary:
        "bg-muted data-[hover=true]:bg-muted/80 data-[active=true]:bg-muted/80",
      navigation:
        "bg-secondary data-[hover=true]:bg-accent data-[active=true]:bg-accent",
      link: "text-primary underline-offset-4 data-[hover=true]:underline data-[active=true]:underline",
    },
    size: {
      xs: "min-h-7 px-2.5 py-1 gap-1",
      sm: "min-h-8 px-3.5 py-1.5 gap-1.5",
      md: "min-h-10 px-4 py-2 gap-2",
      default: "min-h-12 px-6 py-2.5 gap-2",
      lg: "min-h-12 px-8 py-3 gap-2.5",
      icon: "min-h-9 min-w-9 p-0",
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
    rounding: "xl",
  },
});
const buttonTextStyle = tva({
  base: "web:select-none font-sans",
  parentVariants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline:
        "text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground",
      ghost: "text-foreground",
      destructive: "text-destructive-foreground",
      tertiary: "text-muted-foreground",
      navigation: "text-foreground",
      link: "text-primary data-[hover=true]:underline data-[active=true]:underline",
    },
    size: {
      default: "text-sm",
      xs: "text-xs",
      sm: "text-xs",
      md: "text-sm",
      lg: "text-base",
      icon: "text-sm",
    },
  },
});

const buttonSpinnerStyle = tva({
  base: "",
  parentVariants: {
    size: {
      default: "h-4 w-4",
      xs: "h-3 w-3",
      sm: "h-3 w-3",
      md: "h-4 w-4",
      lg: "h-5 w-5",
      icon: "h-4 w-4",
    },
  },
});

const buttonIconStyle = tva({
  base: "fill-none pointer-events-none shrink-0",
  parentVariants: {
    variant: {
      default: "text-primary-foreground",
      secondary: "text-secondary-foreground",
      outline:
        "text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground",
      ghost:
        "text-foreground data-[hover=true]:text-accent-foreground data-[active=true]:text-accent-foreground",
      destructive: "text-destructive-foreground",
      tertiary: "text-muted-foreground",
      navigation: "text-foreground",
      link: "text-primary",
    },
    size: {
      default: "h-4 w-4",
      xs: "h-3 w-3",
      sm: "h-3.5 w-3.5",
      md: "h-4 w-4",
      lg: "h-5 w-5",
      icon: "h-4 w-4",
    },
  },
});
const buttonGroupStyle = tva({
  base: "",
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
    isAttached: {
      true: "gap-0",
    },
    flexDirection: {
      row: "flex-row",
      column: "flex-col",
      "row-reverse": "flex-row-reverse",
      "column-reverse": "flex-col-reverse",
    },
  },
});
type IButtonProps = Omit<
  React.ComponentPropsWithoutRef<typeof UIButton>,
  "context"
> &
  VariantProps<typeof buttonStyle> & {
    className?: string;
    rounded?: VariantProps<typeof buttonStyle>["rounding"];
  };
const Button = React.forwardRef<
  React.ElementRef<typeof UIButton>,
  IButtonProps
>(
  (
    {
      className,
      variant = "default",
      size = "default",
      rounding,
      rounded,
      ...props
    },
    ref,
  ) => {
    const resolvedRounding = rounding ?? rounded ?? "xl";
    return (
      <UIButton
        ref={ref}
        {...props}
        className={buttonStyle({
          variant,
          size,
          rounding: resolvedRounding,
          class: className,
        })}
        context={{ variant, size, rounding: resolvedRounding }}
      />
    );
  },
);
type IButtonTextProps = React.ComponentPropsWithoutRef<typeof UIButton.Text> &
  VariantProps<typeof buttonTextStyle> & { className?: string };
const ButtonText = React.forwardRef<
  React.ElementRef<typeof UIButton.Text>,
  IButtonTextProps
>(({ className, size, style, ...props }, ref) => {
  const { size: parentSize, variant: parentVariant } = useStyleContext(SCOPE);
  const isBold =
    className?.includes("font-bold") || className?.includes("font-heading");
  return (
    <UIButton.Text
      ref={ref}
      {...props}
      style={[
        {
          fontFamily: isBold
            ? "PlusJakartaSans_700Bold"
            : "PlusJakartaSans_600SemiBold",
          fontWeight: "normal",
        },
        style,
      ]}
      className={buttonTextStyle({
        parentVariants: {
          size: parentSize,
          variant: parentVariant,
        },
        size,
        class: className,
      })}
    />
  );
});
const ButtonSpinner = React.forwardRef<
  React.ElementRef<typeof UIButton.Spinner>,
  React.ComponentPropsWithoutRef<typeof UIButton.Spinner>
>(({ className, ...props }, ref) => {
  const { size: parentSize } = useStyleContext(SCOPE);
  return (
    <UIButton.Spinner
      ref={ref}
      {...props}
      className={buttonSpinnerStyle({
        parentVariants: { size: parentSize },
        class: className,
      })}
    />
  );
});
type IButtonIcon = React.ComponentPropsWithoutRef<typeof UIButton.Icon> &
  VariantProps<typeof buttonIconStyle> & {
    className?: string | undefined;
    as?: React.ElementType;
    color?: string;
    height?: number;
    width?: number;
  };
const ButtonIcon = React.forwardRef<
  React.ElementRef<typeof UIButton.Icon>,
  IButtonIcon
>(({ className, size, color, ...props }, ref) => {
  const { size: parentSize, variant: parentVariant } = useStyleContext(SCOPE);
  const colors = useThemeColors();

  const variantIconColors = {
    default: colors.primaryForeground,
    secondary: colors.secondaryForeground,
    outline: colors.foreground,
    ghost: colors.foreground,
    destructive: colors.destructiveForeground,
    tertiary: colors.mutedForeground,
    navigation: colors.foreground,
    link: colors.primary,
  } as const;

  const resolvedColor =
    color ??
    variantIconColors[
    (parentVariant as keyof typeof variantIconColors) ?? "default"
    ] ??
    colors.primaryForeground;

  if (typeof size === "number") {
    return (
      <UIButton.Icon
        ref={ref}
        {...props}
        color={resolvedColor}
        className={buttonIconStyle({ class: className })}
        size={size}
      />
    );
  } else if (
    (props.height !== undefined || props.width !== undefined) &&
    size === undefined
  ) {
    return (
      <UIButton.Icon
        ref={ref}
        {...props}
        color={resolvedColor}
        className={buttonIconStyle({ class: className })}
      />
    );
  }
  return (
    <UIButton.Icon
      {...props}
      color={resolvedColor}
      className={buttonIconStyle({
        parentVariants: {
          size: parentSize,
          variant: parentVariant,
        },
        size,
        class: className,
      })}
      ref={ref}
    />
  );
});
type IButtonGroupProps = React.ComponentPropsWithoutRef<typeof UIButton.Group> &
  VariantProps<typeof buttonGroupStyle>;
const ButtonGroup = React.forwardRef<
  React.ElementRef<typeof UIButton.Group>,
  IButtonGroupProps
>(
  (
    {
      className,
      space = "md",
      isAttached = false,
      flexDirection = "column",
      ...props
    },
    ref,
  ) => {
    return (
      <UIButton.Group
        className={buttonGroupStyle({
          class: className,
          space,
          isAttached,
          flexDirection,
        })}
        {...props}
        ref={ref}
      />
    );
  },
);
Button.displayName = "Button";
ButtonText.displayName = "ButtonText";
ButtonSpinner.displayName = "ButtonSpinner";
ButtonIcon.displayName = "ButtonIcon";
ButtonGroup.displayName = "ButtonGroup";
export { Button, ButtonGroup, ButtonIcon, ButtonSpinner, ButtonText };
