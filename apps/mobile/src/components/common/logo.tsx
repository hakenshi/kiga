import { Image } from "expo-image";
import { useThemeColors } from "@/components/theme/theme-provider";

interface Props {
  size?: "sm" | "md" | "lg" | "xl";
}

const sizes = {
  sm: 40,
  md: 80,
  lg: 120,
  xl: 160,
  "2xl": 200,
};
export default function Logo({ size }: Props) {
  const colors = useThemeColors();

  return (
    <Image
      source={require("../../../assets/images/kiga-logo.svg")}
      style={{
        width: size ? sizes[size] : 160,
        height: size ? sizes[size] : 160,
      }}
      contentFit="contain"
      tintColor={colors.primary}
    />
  );
}
