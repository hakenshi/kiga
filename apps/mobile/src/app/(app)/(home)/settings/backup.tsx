import { Redirect } from "expo-router";

export default function BackupPage() {
  return <Redirect href="/settings" />;
}

/* TODO: implementar criação e restauração de backups locais.
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { DownloadIcon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Link } from "expo-router";
import { ArrowLeftIcon, FolderIcon } from "lucide-react-native";
export default function BackupPage() {
  const colors = useThemeColors()

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link href="/(app)/(home)/settings">
          <ArrowLeftIcon size={16} color={colors.mutedForeground} />
        </Link>
        <Text weight="bold" size="lg">
          Backup
        </Text>
      </SettingsHeader>
      <SettingsContent className={"border-b border-border"}>
        <VStack className={`w-full bg-card p-2 justify-between`} space="md">
          <Text weight="semibold" size="base">
            Fazer Backup
          </Text>
          <Text size="xs" variant="subtitle">
            Salve seus registros e mídias em um arquivo ou em nossa nuvem
          </Text>
          <Button className="justify-start w-40">
            <ButtonIcon as={DownloadIcon} />
            <ButtonText>
              Criar Backup
            </ButtonText>
          </Button>
        </VStack>
        <VStack className={`w-full bg-card border-t border-border p-2 justify-between`} space="md">
          <Text weight="semibold" size="base">
            Restaurar Backup
          </Text>
          <Text size="xs" variant="subtitle">
            Restaure seus registros e mídias em um arquivo ou em nossa nuvem
          </Text>
          <Button variant="secondary" className="justify-start w-48 items-center">
            <ButtonIcon as={FolderIcon} />
            <ButtonText>
              Restaurar Backup
            </ButtonText>
          </Button>
        </VStack>
      </SettingsContent>
    </SettingsShell>
  )
} */
