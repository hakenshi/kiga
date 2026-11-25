'use client';
import { tva, type VariantProps } from '@gluestack-ui/utils/nativewind-utils';
import React from 'react';
import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

const FONT_FAMILY_BY_WEIGHT = {
  normal: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

type TextWeight = keyof typeof FONT_FAMILY_BY_WEIGHT;
type ZincShade = 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950;

function resolveWeightFromClassName(className?: string): TextWeight {
  if (!className) return 'normal';
  const tokens = className.trim().split(/\s+/);
  if (tokens.includes('font-extrabold') || tokens.includes('font-jakarta-extrabold')) {
    return 'extrabold';
  }
  if (
    tokens.includes('font-bold') ||
    tokens.includes('font-heading') ||
    tokens.includes('font-title') ||
    tokens.includes('font-jakarta') ||
    tokens.includes('font-jakarta-bold')
  ) {
    return 'bold';
  }
  if (tokens.includes('font-semibold') || tokens.includes('font-jakarta-semibold')) {
    return 'semibold';
  }
  if (tokens.includes('font-medium') || tokens.includes('font-jakarta-medium')) {
    return 'medium';
  }
  return 'normal';
}

const textStyle = tva({
  base: 'font-sans',
  variants: {
    weight: {
      normal: 'font-normal',
      medium: 'font-medium',
      semibold: 'font-semibold',
      bold: 'font-bold',
      extrabold: 'font-extrabold',
    },
    zinc: {
      50: 'text-zinc-50',
      100: 'text-zinc-100',
      200: 'text-zinc-200',
      300: 'text-zinc-300',
      400: 'text-zinc-400',
      500: 'text-zinc-500',
      600: 'text-zinc-600',
      700: 'text-zinc-700',
      800: 'text-zinc-800',
      900: 'text-zinc-900',
      950: 'text-zinc-950',
    },
    size: {
      xs: 'text-xs',
      sm: 'text-sm',
      base: 'text-base',
      lg: 'text-lg',
      xl: 'text-xl',
      '2xl': 'text-2xl',
      '3xl': 'text-3xl',
    },
  },
  defaultVariants: {
    weight: 'normal',
    zinc: 900,
    size: 'sm',
  },
});

type ITextProps = RNTextProps &
  Omit<VariantProps<typeof textStyle>, 'zinc'> & {
    className?: string;
    zinc?: ZincShade | `${ZincShade}`;
  };

const Text = React.forwardRef<React.ComponentRef<typeof RNText>, ITextProps>(
  ({ className, weight, zinc, size, style, ...props }, ref) => {
    const resolvedWeight = weight ?? resolveWeightFromClassName(className);
    const resolvedZinc =
      zinc !== undefined ? (Number(zinc) as ZincShade) : undefined;

    return (
      <RNText
        ref={ref}
        {...props}
        style={[
          {
            fontFamily: FONT_FAMILY_BY_WEIGHT[resolvedWeight],
            fontWeight: 'normal',
          },
          style,
        ]}
        className={textStyle({
          weight: resolvedWeight,
          zinc: resolvedZinc,
          size,
          class: className,
        })}
      />
    );
  }
);

Text.displayName = 'Text';

export { Text, textStyle };
export type { ITextProps, TextWeight, ZincShade };
