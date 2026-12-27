import FloatingActionButton from "@/components/common/floating-action-button";
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import ThemeSwitcher from "@/components/settings/theme-switcher";
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogBody,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
} from "@/components/ui/alert-dialog";
import { Button, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { CircleIcon } from "@/components/ui/icon";

import {
  Radio,
  RadioGroup,
  RadioIcon,
  RadioIndicator,
  RadioLabel,
} from "@/components/ui/radio";
import { Text } from "@/components/ui/text";
import {
  useResolvedThemeVariant,
  useThemeColors,
} from "@/components/theme/theme-provider";
import {
  useActivateTheme,
  useDeleteTheme,
  useThemes,
} from "@/queries/themes/hooks";
import { useNewThemeCacheStore } from "@/stores/new-theme-cache-store";
import { Link, useRouter } from "expo-router";
import { ArrowLeftIcon, Circle, PencilIcon, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView } from "react-native";

export default function ThemePage() {
  const activeVariant = useResolvedThemeVariant();
  const themes = useThemes(activeVariant);
  const activateTheme = useActivateTheme();
  const deleteTheme = useDeleteTheme();
  const startNew = useNewThemeCacheStore((s) => s.startNew);
  const loadDraft = useNewThemeCacheStore((s) => s.load);
  const [deleting, setDeleting] = useState<Theme>();
  const colors = useThemeColors();
  const router = useRouter();

  const activeTheme = themes[0];
  const selectedTheme = activeTheme ? String(activeTheme.id) : "";

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Tema
        </Text>
      </SettingsHeader>
      <SettingsContent>
        <HStack className="items-center justify-between">
          <Text weight="bold">Modo do tema</Text>
          <ThemeSwitcher />
        </HStack>
      </SettingsContent>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 60,
          backgroundColor: colors.card,
        }}
      >
        <RadioGroup
          className="gap-0"
          value={selectedTheme}
          onChange={(id) => activateTheme.mutate(Number(id))}
        >
          {themes.map((t, index) => (
            <HStack
              space="md"
              className={`${index !== 0 ? "border-t" : ""} border-border/85 w-full px-2 py-4 bg-card items-center`}
              key={t.id}
            >
              <Radio
                value={String(t.id)}
                className="flex-1 items-center justify-between"
                hitSlop={10}
              >
                <HStack space="sm">
                  <HStack
                    className={`items-center`}
                    style={{
                      backgroundColor: t.background,
                      borderWidth: 1,
                      borderRadius: 5,
                      borderColor: t.border,
                    }}
                  >
                    <Circle fill={t.primary} strokeWidth={0} size={16} />
                    <Circle fill={t.accent} strokeWidth={0} size={20} />
                  </HStack>
                  <Text weight="bold">{t.name}</Text>
                </HStack>
                <RadioLabel className="font-jakarta text-sm">
                  {String(t.id) === selectedTheme ? "Em uso" : ""}
                </RadioLabel>
                <RadioIndicator>
                  <RadioIcon as={CircleIcon} />
                </RadioIndicator>
              </Radio>
              {t.userId !== null && (
                <>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Editar ${t.name}`}
                    hitSlop={8}
                    onPress={() => {
                      loadDraft(t);
                      router.push("/settings/theme/new");
                    }}
                  >
                    <PencilIcon size={18} color={colors.mutedForeground} />
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Excluir ${t.name}`}
                    hitSlop={8}
                    onPress={() => setDeleting(t)}
                  >
                    <Trash2 size={18} color={colors.destructive} />
                  </Pressable>
                </>
              )}
            </HStack>
          ))}
        </RadioGroup>
      </ScrollView>
      <FloatingActionButton
        onPress={() => {
          startNew();
          router.push("/settings/theme/new");
        }}
      />
      {deleting && (
        <AlertDialog isOpen onClose={() => setDeleting(undefined)}>
          <AlertDialogBackdrop />
          <AlertDialogContent>
            <AlertDialogHeader>
              <Text weight="bold" size="lg">
                Excluir tema
              </Text>
            </AlertDialogHeader>
            <AlertDialogBody>
              <Text variant="secondary">
                “{deleting.name}” será apagado deste aparelho.
              </Text>
            </AlertDialogBody>
            <AlertDialogFooter>
              <Button
                variant="outline"
                size="md"
                onPress={() => setDeleting(undefined)}
              >
                <ButtonText>Cancelar</ButtonText>
              </Button>
              <Button
                variant="destructive"
                size="md"
                disabled={deleteTheme.isPending}
                onPress={() =>
                  deleteTheme.mutate(deleting.id, {
                    onSuccess: () => setDeleting(undefined),
                  })
                }
              >
                <ButtonText>Excluir</ButtonText>
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </SettingsShell>
  );
}
