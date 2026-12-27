import { VStack } from "@/components/ui/vstack";
import { Text } from "@/components/ui/text";
import { Href, Link, useRouter } from "expo-router";
import { LogOutIcon } from "lucide-react-native";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { ScrollView, View } from "react-native";
import SettingsHeader from "@/components/settings/header";
import SettingsShell from "@/components/settings";
import SettingsItem from "@/components/settings/list/item";
import SettingsContent from "@/components/settings/content";
import { useAuthStore } from "@/stores/auth-store";

type SettingsListItem = {
  title: string;
  subtitle: string;
  url: Href;
};

const settingsListItems: {
  writingSettings: SettingsListItem[];
  securitySettings: SettingsListItem[];
  // backupSettings: SettingsListItem[]
} = {
  writingSettings: [
    {
      url: "/settings/theme",
      title: "Tema",
      subtitle: "Ajuste a aparência do aplicativo",
    },
    {
      title: "Minhas Listas",
      subtitle: "Edite suas emoções, pensamentos, reações e comportamentos",
      url: "/settings/list",
    },
    /* TODO: reativar quando a tela de pessoas e assuntos estiver pronta.
    {
      title: "Pessoas e Assuntos",
      subtitle: "Organize quem e o que aparece nas suas notas",
      url: "/settings/people"
    }, */
  ],
  securitySettings: [
    {
      url: "/settings/password",
      title: "Senha",
      subtitle: "Altere a senha da sua conta",
    },
    {
      url: "/settings/storage",
      title: "Armazenamento",
      subtitle: "Exclua sua conta e seus dados deste aparelho",
    },
  ],
  /* TODO: reativar com o backup local.
  backupSettings: [
    {
      url: "/settings/backup",
      title: "Backup",
      subtitle: "Faça backup dos seus dados",
    }
  ] */
};
export default function SettingsPage() {
  const router = useRouter();
  return (
    <VStack className="flex-1 bg-background" space="xl">
      <SettingsShell>
        <SettingsHeader>
          <Text weight="bold" size="lg">
            Configurações
          </Text>
        </SettingsHeader>
        <ScrollView showsVerticalScrollIndicator={false}>
          <SettingsContent>
            {settingsListItems.writingSettings.map((item, i) => (
              <Link href={item.url} key={i}>
                <SettingsItem
                  title={item.title}
                  subtitle={item.subtitle}
                  borderVisible={i !== 0}
                />
              </Link>
            ))}
            <Text
              className="border-t border-border/85 pt-4"
              weight="semibold"
              size="lg"
            >
              Segurança
            </Text>
            {settingsListItems.securitySettings.map((item, i) => (
              <Link href={item.url} key={i}>
                <SettingsItem
                  title={item.title}
                  subtitle={item.subtitle}
                  borderVisible={i !== 0}
                />
              </Link>
            ))}
            {/* {settingsListItems.backupSettings.map((item, i) => (
            <Link href={item.url} key={i}>
              <SettingsItem title={item.title} subtitle={item.subtitle} borderVisible={i !== 0} />
            </Link>
          ))} */}
            <Text
              className="border-t border-border/85 pt-4"
              weight="semibold"
              size="lg"
            >
              Sobre
            </Text>
            <Link href="/settings/faq">
              <SettingsItem
                title="Dúvidas Frequentes"
                subtitle="Saiba como usar o Kiga"
                borderVisible={false}
              />
            </Link>
          </SettingsContent>
        </ScrollView>
      </SettingsShell>
      <View className="px-2 justify-center py-6">
        <Button
          onPress={() => {
            useAuthStore.getState().logout();
            router.replace("/");
          }}
          variant="destructive"
        >
          <ButtonText>Sair da conta</ButtonText>
          <ButtonIcon as={LogOutIcon} />
        </Button>
      </View>
    </VStack>
  );
}
