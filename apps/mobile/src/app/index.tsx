import Logo from "@/components/common/logo";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { useAuthStore } from "@/stores/auth-store";
import { Link, Redirect } from "expo-router";
import { ArrowRightIcon, UserIcon } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { top, bottom } = useSafeAreaInsets();

  if (isAuthenticated) {
    return <Redirect href="/home" />;
  }

  return (
    <VStack
      className="flex-1 bg-background justify-center items-center px-5"
      style={{ paddingTop: top + 24, paddingBottom: Math.max(bottom, 16) + 16 }}
    >
      <VStack className="flex-1 justify-center items-center gap-4">
        <Logo size="xl" />
        <Text variant="title" className="text-center">
          Bem-vindo ao Kiga!
        </Text>
        <Text variant="subtitle" size="lg" className="text-center">
          Seu diário privado para registrar pensamentos, emoções e humor.
        </Text>
        <Text variant="subtitle" size="lg" className="text-center">
          100% offline
        </Text>
      </VStack>
      <VStack space="md" className="w-full justify-end">
        <Link href="/(auth)/register" push asChild>
          <Button>
            <ButtonIcon as={UserIcon} size="md" />
            <ButtonText>
              Começar agora - Criar Conta
            </ButtonText>
          </Button>
        </Link>
        <HStack className="items-center justify-center flex-wrap pt-6 gap-1">
          <Text variant="muted" size="sm">
            Já possui uma conta?
          </Text>
          <Link href="/(auth)/login" push asChild>
            <Button variant="ghost" className="shadow-none">
              <ButtonText className="font-bold">
                Fazer Login
              </ButtonText>
              <ButtonIcon as={ArrowRightIcon} size="sm" />
            </Button>
          </Link>
        </HStack>
      </VStack>
    </VStack >
  );
}
