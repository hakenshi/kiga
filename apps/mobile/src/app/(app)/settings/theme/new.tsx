import NoteBodyShell from "@/components/note/note-body";
import Content from "@/components/note/note-body/content";
import NoteFooterShell from "@/components/note/note-footer";
import ContinueButton from "@/components/note/note-footer/continue-button";
import KeepButton from "@/components/note/note-footer/keep-button";
import NoteHeader from "@/components/note/note-header";
import Actions from "@/components/note/note-header/actions";
import Author from "@/components/note/note-header/author";
import Fixed from "@/components/note/note-header/fixed";
import NoteShell from "@/components/note/note-shell";
import { RepostDrawer } from "@/components/note/repost-drawer";
import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import ThemeSwitcher from "@/components/settings/theme-switcher";
import ThemeColorSelector from "@/components/settings/theme/color-selector";
import { ThemeScope, useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
} from "@/components/ui/form-control";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { themeInsertSchema } from "@/lib/db/zod/schemas/theme/index.schema";
import type { ThemeVariant } from "@/lib/db/schema";
import { useCreateTheme, useUpdateTheme } from "@/queries/themes/hooks";
import {
  useNewThemeCacheStore,
  type ThemeColorField,
} from "@/stores/new-theme-cache-store";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { ArrowLeftIcon } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, ScrollView } from "react-native";

const previewNote: Note = {
  id: -1,
  userId: -1,
  content:
    "Saí para caminhar sem pressa hoje. Na volta, fiz café e fiquei um tempo na janela ouvindo a chuva.",
  behaviorReport: "",
  noteType: "note",
  moodId: null,
  liked: false,
  fixed: false,
  date: new Date(2026, 11, 7),
  createdAt: new Date(2026, 11, 7),
  updatedAt: null,
  deletedAt: null,
  noteBehaviors: [],
  noteEmotions: [],
  noteImages: [],
  noteReactions: [],
  noteThoughts: [],
  mood: null,
  thread: [],
  repostSource: [],
};

const COLOR_ROWS: readonly (readonly {
  field: ThemeColorField;
  title: string;
}[])[] = [
    [
      { field: "background", title: "Fundo" },
      { field: "card", title: "Superfície" },
    ],
    [
      { field: "foreground", title: "Texto" },
      { field: "mutedForeground", title: "Texto secundário" },
    ],
    [
      { field: "primary", title: "Botões" },
      { field: "primaryForeground", title: "Texto dos botões" },
    ],
    [
      { field: "border", title: "Borda" },
      { field: "secondary", title: "Secundário" },
    ],
  ];

const DRAFT_VARIANTS: readonly ThemeVariant[] = ["light", "dark"];

export default function NewThemePage() {
  const router = useRouter();
  const [fakeNote, setFakeNote] = useState(previewNote);

  const activeVariant = useNewThemeCacheStore((s) => s.variant);
  const setVariant = useNewThemeCacheStore((s) => s.setVariant);
  const appColors = useThemeColors();
  const createTheme = useCreateTheme();
  const updateTheme = useUpdateTheme();

  const themeId = useNewThemeCacheStore((s) => s.themeId);
  const name = useNewThemeCacheStore((s) => s.name);
  const draftColors = useNewThemeCacheStore((s) => s.themes[activeVariant]);
  const setName = useNewThemeCacheStore((s) => s.setName);
  const clearDraft = useNewThemeCacheStore((s) => s.clear);

  const { control, handleSubmit } = useForm<ThemeInsert>({
    resolver: zodResolver(themeInsertSchema),
    values: {
      name,
      variant: activeVariant,
      ...draftColors,
      uiFont: 1,
      uiFontSize: 16,
      noteFont: 1,
      noteFontSize: 16,
    },
  });

  const onSubmit = (data: ThemeInsert) => {
    const onSuccess = () => {
      clearDraft();
      router.back();
    };

    if (themeId === null) {
      createTheme.mutate(data, { onSuccess });
    } else {
      updateTheme.mutate(
        { themeId, data: { name: data.name, ...draftColors } },
        { onSuccess },
      );
    }
  };

  return (
    <SettingsShell>
      <SettingsHeader justify="between">
        <HStack className="items-center" space="sm">
          <Link asChild href="/settings/theme">
            <Pressable hitSlop={10}>
              <ArrowLeftIcon size={16} color={appColors.mutedForeground} />
            </Pressable>
          </Link>
          <Text weight="bold" size="lg">
            {themeId === null ? "Novo Tema" : "Editar tema"}
          </Text>
        </HStack>
        <Button
          size="sm"
          onPress={handleSubmit(onSubmit)}
          disabled={createTheme.isPending || updateTheme.isPending}
        >
          <ButtonText>Salvar</ButtonText>
        </Button>
      </SettingsHeader>

      <ScrollView
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 32 }}
      >
        <SettingsContent className="border-b border-border/90">
          <VStack space="sm">
            <HStack className="justify-between items-center">
              <Text weight="bold" size="lg">
                Prévia
              </Text>
              {themeId === null && (
                <ThemeSwitcher
                  variants={DRAFT_VARIANTS}
                  value={activeVariant}
                  onChange={setVariant}
                />
              )}
            </HStack>
            <ThemeScope colors={draftColors}>
              <VStack className="px-2 py-4 rounded-xl bg-background">
                <VStack
                  space="md"
                  className="border rounded-lg border-border/90 bg-card p-4"
                >
                  <NoteShell
                    note={fakeNote}
                    preview
                    onPreviewUpdate={(data) =>
                      setFakeNote((prev) => ({ ...prev, ...data }))
                    }
                  >
                    {fakeNote.fixed && <Fixed />}
                    <NoteHeader>
                      <Author />
                      <Actions />
                    </NoteHeader>
                    <NoteBodyShell>
                      <Content />
                    </NoteBodyShell>
                    <NoteFooterShell>
                      <HStack space="sm">
                        <ContinueButton />
                        <RepostDrawer />
                        <KeepButton />
                      </HStack>
                    </NoteFooterShell>
                  </NoteShell>
                </VStack>
              </VStack>
            </ThemeScope>
          </VStack>
        </SettingsContent>

        <VStack className="p-4" space="lg">
          <VStack space="xs">
            <Text weight="bold" size="base">
              Nome do tema
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <FormControl isInvalid={Boolean(fieldState.error)}>
                  <Input className="bg-card rounded-xl px-3">
                    <InputField
                      value={field.value}
                      onChangeText={(value) => {
                        field.onChange(value);
                        setName(value);
                      }}
                      onBlur={field.onBlur}
                      placeholder="Ex.: Azul da manhã"
                      maxLength={40}
                    />
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {fieldState.error?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          </VStack>

          <VStack space="md">
            <Text weight="bold" size="lg">
              Cores
            </Text>
            <VStack space="sm">
              {COLOR_ROWS.map((row, rowIndex) => (
                <HStack key={rowIndex} space="sm">
                  {row.map(({ field, title }, i) => (
                    <Link
                      key={i}
                      className="flex-1"
                      href={{
                        pathname: "/settings/theme/color",
                        params: { field, title },
                      }}
                    >
                      <ThemeColorSelector
                        title={title}
                        color={draftColors[field]}
                      />
                    </Link>
                  ))}
                </HStack>
              ))}
            </VStack>
          </VStack>
        </VStack>
      </ScrollView>
    </SettingsShell>
  );
}
