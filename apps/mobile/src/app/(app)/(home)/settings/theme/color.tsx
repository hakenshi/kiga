import ThemeColorPicker from "@/components/settings/theme/color-picker";
import { ThemeScope, useThemeColors } from "@/components/theme/theme-provider";
import {
  Avatar,
  AvatarFallbackText,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { tailwindColorFamilies } from "@/lib/data/colors";
import { selectAvatarUrl, useAuthStore } from "@/stores/auth-store";
import {
  useNewThemeCacheStore,
  type ThemeColorField,
} from "@/stores/new-theme-cache-store";
import { useLocalSearchParams, useRouter } from "expo-router";
import { HeartIcon, PlusIcon } from "lucide-react-native";

const COLOR_FIELD_INFO: Record<
  ThemeColorField,
  { label: string; description: string }
> = {
  background: {
    label: "Fundo",
    description: "Aparece no fundo principal atrás dos cards e listas.",
  },
  card: {
    label: "Superfície",
    description: "Aparece no fundo das notas, cards e cabeçalhos.",
  },
  border: {
    label: "Borda",
    description: "Aparece nas linhas divisórias e contornos dos cards.",
  },
  foreground: {
    label: "Texto",
    description: "Aparece nos títulos e no conteúdo principal das notas.",
  },
  mutedForeground: {
    label: "Texto secundário",
    description: "Aparece em datas, @usuário, subtítulos e ícones sutis.",
  },
  primary: {
    label: "Botões",
    description: "Aparece nos botões de ação principais do aplicativo.",
  },
  primaryForeground: {
    label: "Texto dos botões",
    description: "Aparece no texto e ícones dentro dos botões principais.",
  },
  secondary: {
    label: "Secundário",
    description: "Aparece nos botões secundários e ações rápidas das notas.",
  },
  secondaryForeground: {
    label: "Texto secundário do botão",
    description: "Aparece no texto dentro dos botões secundários.",
  },
  accent: {
    label: "Destaque",
    description: "Aparece em elementos destacados e estados selecionados.",
  },
  accentForeground: {
    label: "Texto de destaque",
    description: "Aparece sobre elementos em cor de destaque.",
  },
  destructive: {
    label: "Destrutivo",
    description: "Aparece em ações de exclusão e alertas de erro.",
  },
  destructiveForeground: {
    label: "Texto destrutivo",
    description: "Aparece no texto sobre botões destrutivos.",
  },
};

function LiveThemePreview() {
  const colors = useThemeColors();
  const user = useAuthStore((s) => s.user);
  const avatarUrl = useAuthStore(selectAvatarUrl);

  return (
    <VStack className="bg-background rounded-xl p-3 border border-border/85">
      <VStack
        className="bg-card border border-border rounded-xl p-3"
        space="sm"
      >
        <HStack className="items-center justify-between">
          <HStack className="items-center" space="sm">
            <Avatar className="w-8 h-8">
              <AvatarFallbackText className="font-heading">
                {user?.firstName?.charAt(0) || "U"}
              </AvatarFallbackText>
              <AvatarImage source={{ uri: avatarUrl }} />
            </Avatar>
            <VStack>
              <HStack className="items-center" space="xs">
                <Text variant="heading" size="sm">
                  {user?.firstName} {user?.secondName}
                </Text>
                <Text variant="muted" size="xs">
                  Dez 07
                </Text>
              </HStack>
              <Text variant="muted" size="xs">
                @{user?.username}
              </Text>
            </VStack>
          </HStack>
        </HStack>

        <Text variant="body" size="sm">
          Saí para caminhar sem pressa hoje e fiz café ouvindo a chuva.
        </Text>

        <HStack className="items-center justify-between pt-1">
          <HStack
            className="items-center bg-secondary px-3 py-1.5 rounded-full"
            space="xs"
          >
            <HeartIcon size={12} color={colors.mutedForeground} />
            <Text
              className="text-secondary-foreground"
              size="xs"
              weight="semibold"
            >
              Guardar
            </Text>
          </HStack>

          <Button size="xs" rounding="lg" pointerEvents="none">
            <ButtonIcon as={PlusIcon} />
            <ButtonText>Nova nota</ButtonText>
          </Button>
        </HStack>
      </VStack>
    </VStack>
  );
}

export default function ThemeColorPage() {
  const router = useRouter();
  const { field, title } = useLocalSearchParams<{
    field?: string;
    title?: string;
  }>();

  const colorField: ThemeColorField =
    field && field in COLOR_FIELD_INFO ? (field as ThemeColorField) : "primary";

  const activeVariant = useNewThemeCacheStore((s) => s.variant);
  const draftColors = useNewThemeCacheStore((s) => s.themes[activeVariant]);
  const setColor = useNewThemeCacheStore((s) => s.setColor);
  const info = COLOR_FIELD_INFO[colorField];

  return (
    <ThemeColorPicker
      key={`${activeVariant}-${colorField}`}
      title={title || info.label}
      description={info.description}
      colors={tailwindColorFamilies}
      initialColor={draftColors[colorField]}
      renderPreview={(hex) => (
        <ThemeScope colors={{ ...draftColors, [colorField]: hex }}>
          <LiveThemePreview />
        </ThemeScope>
      )}
      onBack={() => router.back()}
      onConfirm={(hex) => {
        setColor(activeVariant, colorField, hex);
        router.back();
      }}
    />
  );
}
