import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { HStack } from "@/components/ui/hstack";
import { Href, Link, RelativePathString, useRouter } from "expo-router";
import { ArrowRightIcon, ChevronRightIcon, LogOutIcon } from "lucide-react-native";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { View } from "react-native";
import SettingsHeader from "@/components/settings/header";
import SettingsShell from "@/components/settings";
import SettingsItem from "@/components/settings/list/item";
import SettingsContent from "@/components/settings/content";
import { useThemeColors } from "@/components/theme-provider";
import { AuthRepository } from "@/repositories/auth-repository";
import { useAuthStore } from "@/stores/auth-store";

type SettingsListItem = {
  title: string
  subtitle: string
  url: Href
}

const settingsListItems: {
  writingSettings: SettingsListItem[],
  backupSettings: SettingsListItem[]
} = {
  writingSettings: [
    {
      url: "/settings/theme",
      title: "Tema",
      subtitle: "Ajuste a aparência do aplicativo"
    },
    {
      title: "Minhas Listas",
      subtitle: "Edite suas emoções, humores, pensamentos e reações",
      url: "/settings/list"
    },
    {
      title: "Pessoas e Assuntos",
      subtitle: "Organize quem e o que aparece nas suas notas",
      url: "/settings/people"
    },

  ],
  backupSettings: [
    {
      url: "/settings/backup",
      title: "Backup",
      subtitle: "Faça backup dos seus dados",
    },
    {
      title: "Armazenamento",
      subtitle: "Dados localmente armazenados pelo kiga",
      url: "/settings/storage"
    }
  ]
}
export default function SettingsPage() {
  const colors = useThemeColors();
  const router = useRouter()
  return (
    <VStack className="flex-1 bg-background" space="xl">
      <SettingsShell>
        <SettingsHeader>
          <Text weight="bold" size="lg">
            Configurações
          </Text>
        </SettingsHeader>
        <SettingsContent>
          {settingsListItems.writingSettings.map((item, i) => (
            <Link href={item.url} key={i}>
              <SettingsItem title={item.title} subtitle={item.subtitle} borderVisible={i !== 0} />
            </Link>
          ))}
          <Text className="border-t border-border/85 pt-4" weight="semibold" size="lg">
            Segurança
          </Text>
          {settingsListItems.backupSettings.map((item, i) => (
            <Link href={item.url} key={i}>
              <SettingsItem title={item.title} subtitle={item.subtitle} borderVisible={i !== 0} />
            </Link>
          ))}
          <Text className="border-t border-border/85 pt-4" weight="semibold" size="lg">
            Sobre
          </Text>
          <Link href="/settings/faq">
            <SettingsItem
              title="Dúvidas Frequentes"
              subtitle="Clique aqui para entender melhor sobre o kiga"
              borderVisible={false}
            />
          </Link>
        </SettingsContent>
      </SettingsShell >
      <View className="px-2 justify-center py-6">
        <Button onPress={() => {
          useAuthStore.getState().logout()
          router.push("/")
        }} variant="destructive">
          <ButtonText>
            Sair da conta
          </ButtonText>
          <ButtonIcon as={LogOutIcon} />
        </Button>
      </View>
    </VStack>
  )
}
