import { Redirect } from "expo-router";

export default function DataPage() {
  return <Redirect href="/settings" />;
}

/* TODO: implementar exclusão dos dados locais.
import { Link } from "expo-router";
import { ArrowLeftIcon, FolderIcon, TrashIcon } from "lucide-react-native";
import { Pressable } from "react-native";
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme-provider";
import { Text } from "@/components/ui/text";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { VStack } from "@/components/ui/vstack";

export default function DataPage() {
  const colors = useThemeColors();

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Armazenamento
        </Text>
      </SettingsHeader>
      <SettingsContent className="border-b border-border/90">
        <VStack className={`w-full bg-card p-2 justify-between`} space="md">
          <Text weight="semibold" size="base">
            Excluir dados
          </Text>
          <Text size="xs" variant="subtitle">
            Apague todos os seus dados locais do kiga. Essa ação é irreversível, recomendamos que você a use com sabedoria.
          </Text>
          <Button variant="destructive" className="justify-start w-44 items-center">
            <ButtonIcon as={TrashIcon} />
            <ButtonText>
              Apagar dados
            </ButtonText>
          </Button>
        </VStack>
      </SettingsContent>
    </SettingsShell>
  );
} */
