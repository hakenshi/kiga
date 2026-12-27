"use client";
import React from "react";
import { StyleSheet, View, type ColorValue } from "react-native";
import { Image, type ImageProps } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { tva, type VariantProps } from "@gluestack-ui/utils/nativewind-utils";
import { useThemeColors } from "@/components/theme/theme-provider";
import { resolveBannerGradient } from "@/lib/data/colors";

type GradientColors = readonly [ColorValue, ColorValue, ...ColorValue[]];

interface BannerContextValue {
  imageLoaded: boolean;
  setImageLoaded: (loaded: boolean) => void;
}

const BannerContext = React.createContext<BannerContextValue>({
  imageLoaded: false,
  setImageLoaded: () => { },
});

const bannerStyle = tva({
  base: "relative flex w-full shrink-0 overflow-hidden bg-card",
  variants: {
    size: {
      sm: "h-28",
      md: "h-36",
      lg: "h-44",
      xl: "h-52",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

const bannerFallbackStyle = tva({
  base: "absolute inset-0 h-full w-full items-center justify-center",
});

const bannerImageStyle = tva({
  base: "absolute inset-0 h-full w-full",
});

type IBannerProps = React.ComponentPropsWithoutRef<typeof View> &
  VariantProps<typeof bannerStyle>;

const Banner = React.forwardRef<React.ComponentRef<typeof View>, IBannerProps>(
  function Banner({ className, size = "md", children, ...props }, ref) {
    const [imageLoaded, setImageLoaded] = React.useState(false);
    const contextValue = React.useMemo(
      () => ({ imageLoaded, setImageLoaded }),
      [imageLoaded],
    );

    return (
      <BannerContext.Provider value={contextValue}>
        <View
          ref={ref}
          {...props}
          className={bannerStyle({ size, class: className })}
        >
          {children}
        </View>
      </BannerContext.Provider>
    );
  },
);
Banner.displayName = "Banner";

type IBannerFallbackProps = React.ComponentPropsWithoutRef<typeof View> &
  VariantProps<typeof bannerFallbackStyle> & {
    colors?: GradientColors;
  };

const BannerFallback = React.forwardRef<
  React.ComponentRef<typeof View>,
  IBannerFallbackProps
>(function BannerFallback({ className, colors, children, ...props }, ref) {
  const { imageLoaded } = React.useContext(BannerContext);
  const themeColors = useThemeColors();
  const gradientColors = colors ?? resolveBannerGradient(themeColors.primary);

  if (imageLoaded) return null;

  return (
    <View
      ref={ref}
      {...props}
      className={bannerFallbackStyle({ class: className })}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {children}
    </View>
  );
});
BannerFallback.displayName = "BannerFallback";

type BannerImageSource =
  | number
  | {
    uri?: string | null;
  };

type IBannerImageProps = Omit<ImageProps, "source"> &
  VariantProps<typeof bannerImageStyle> & {
    source?: BannerImageSource | null;
  };

function resolveImageSource(
  source?: BannerImageSource | null,
): number | { uri: string } | undefined {
  if (!source) return undefined;
  if (typeof source === "number") return source;
  if (
    "uri" in source &&
    typeof source.uri === "string" &&
    source.uri.trim().length > 0
  ) {
    return { uri: source.uri };
  }
  return undefined;
}

function getSourceKey(source?: BannerImageSource | null): string {
  if (!source) return "";
  if (typeof source === "number") return String(source);
  if ("uri" in source) return source.uri ?? "";
  return "";
}

const BannerImage = React.forwardRef<
  React.ComponentRef<typeof Image>,
  IBannerImageProps
>(function BannerImage(
  { className, source, style, onLoad, onError, contentFit = "cover", ...props },
  ref,
) {
  const { setImageLoaded } = React.useContext(BannerContext);
  const sourceKey = getSourceKey(source);
  const [failedKey, setFailedKey] = React.useState("");

  const resolvedSource = resolveImageSource(source);
  const hasError = failedKey !== "" && failedKey === sourceKey;

  React.useEffect(() => {
    if (!resolvedSource || hasError) {
      setImageLoaded(false);
    }
    return () => {
      setImageLoaded(false);
    };
  }, [resolvedSource, hasError, sourceKey, setImageLoaded]);

  if (!resolvedSource || hasError) return null;

  return (
    <Image
      ref={ref}
      {...props}
      source={resolvedSource}
      recyclingKey={sourceKey}
      cachePolicy="memory-disk"
      transition={0}
      contentFit={contentFit}
      style={[
        StyleSheet.absoluteFill,
        { width: "100%", height: "100%" },
        style,
      ]}
      onLoad={(e) => {
        setImageLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        setFailedKey(sourceKey);
        setImageLoaded(false);
        onError?.(e);
      }}
      className={bannerImageStyle({ class: className })}
    />
  );
});
BannerImage.displayName = "BannerImage";

export { Banner, BannerFallback, BannerImage };
