import { Link, useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeftIcon, TrashIcon } from "lucide-react-native";
import { useState } from "react";
import { Pressable } from "react-native";
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme/theme-provider";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Text } from "@/components/ui/text";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { VStack } from "@/components/ui/vstack";
import { authMutations } from "@/queries/auth/mutations";

export default function DataPage() {
  const router = useRouter();
  const colors = useThemeColors();
  const [confirming, setConfirming] = useState(false);
  const deleteAccount = useMutation(authMutations.deleteAccount());

  // A tela desmonta quando a sessão acaba, por isso não dá para usar o
  // onSuccess do mutate, que só roda com a tela montada.
  const confirm = () =>
    deleteAccount.mutateAsync().then(
      () => router.replace("/"),
      () => setConfirming(false), // O MutationCache já apresenta o erro.
    );

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable accessibilityLabel="Voltar às configurações" hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Armazenamento
        </Text>
      </SettingsHeader>
      <SettingsContent className="border-b border-border/90">
        <VStack className="w-full bg-card p-2 justify-between" space="md">
          <Text weight="semibold" size="base">
            Excluir conta e dados
          </Text>
          <Text size="xs" variant="subtitle">
            Apaga deste aparelho a sua conta, notas, listas e temas. Essa ação é
            irreversível. As outras contas não são afetadas.
          </Text>
          <Button
            testID="delete-account-button"
            variant="destructive"
            className="justify-start w-44 items-center"
            onPress={() => setConfirming(true)}
          >
            <ButtonIcon as={TrashIcon} />
            <ButtonText>Excluir conta</ButtonText>
          </Button>
        </VStack>
      </SettingsContent>
      <AlertDialog isOpen={confirming} onClose={() => setConfirming(false)}>
        <AlertDialogBackdrop />
        <AlertDialogContent>
          <AlertDialogHeader>
            <Text weight="bold" size="lg">
              Excluir conta
            </Text>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text variant="secondary">
              Sua conta e todas as suas notas serão apagadas deste aparelho. Não
              dá para desfazer.
            </Text>
          </AlertDialogBody>
          <AlertDialogFooter>
            <Button
              variant="outline"
              size="md"
              onPress={() => setConfirming(false)}
            >
              <ButtonText>Cancelar</ButtonText>
            </Button>
            <Button
              variant="destructive"
              size="md"
              disabled={deleteAccount.isPending}
              onPress={confirm}
            >
              <ButtonText>Excluir conta</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </SettingsShell>
  );
}
