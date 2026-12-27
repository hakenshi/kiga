import { Image } from "expo-image";
import { useThemeColors } from "@/components/theme/theme-provider";

interface Props {
  size: "xs" | "sm" | "md" | "lg" | "xl";
}

const sizes = {
  xs: 30,
  sm: 40,
  md: 80,
  lg: 120,
  xl: 160,
  "2xl": 200,
};
export default function Logo({ size = "xl" }: Props) {
  const colors = useThemeColors();

  return (
    <Image
      source={require("../../../assets/images/kiga-logo.svg")}
      style={{
        width: sizes[size],
        height: sizes[size],
      }}
      contentFit="contain"
      tintColor={colors.primary}
    />
  );
}
