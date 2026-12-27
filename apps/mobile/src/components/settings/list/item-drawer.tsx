import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { behaviorCreateFormSchema } from "@/lib/db/zod/schemas/behavior/index.schema";
import { categoryCreateFormSchema } from "@/lib/db/zod/schemas/category/index.schema";
import { emotionCreateFormSchema } from "@/lib/db/zod/schemas/emotion/index.schema";
import { reactionCreateFormSchema } from "@/lib/db/zod/schemas/reaction/index.schema";
import { thoughtCreateFormSchema } from "@/lib/db/zod/schemas/thought/index.schema";
import { behaviorMutations } from "@/queries/behaviors/mutations";
import { categoryMutations } from "@/queries/categories/mutations";
import { categoryQueries } from "@/queries/categories/queries";
import { emotionMutations } from "@/queries/emotions/mutations";
import { reactionMutations } from "@/queries/reactions/mutations";
import { thoughtMutations } from "@/queries/thoughts/mutations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { FolderPlus, PlusIcon, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Keyboard } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const forms = {
  emotion: {
    title: "Nova emoção",
    placeholder: "Nome da emoção",
    submit: "Criar emoção",
    schema: emotionCreateFormSchema,
  },
  reaction: {
    title: "Nova reação",
    placeholder: "Nome da reação",
    submit: "Criar reação",
    schema: reactionCreateFormSchema,
  },
  behavior: {
    title: "Novo comportamento",
    placeholder: "Nome do comportamento",
    submit: "Criar comportamento",
    schema: behaviorCreateFormSchema,
  },
  thought: {
    title: "Novo pensamento",
    placeholder: "Escreva o pensamento",
    submit: "Criar pensamento",
    schema: thoughtCreateFormSchema,
  },
  category: {
    title: "Nova categoria",
    placeholder: "Nome da categoria",
    submit: "Criar categoria",
    schema: categoryCreateFormSchema,
  },
};

export type ListItem = {
  id: number;
  name: string | null;
  userId: number | null;
  categoryId?: number | null;
};

export type ListCategory = Pick<Category, "id" | "name" | "userId">;

const editTitles = {
  emotion: "Editar emoção",
  reaction: "Editar reação",
  behavior: "Editar comportamento",
  thought: "Editar pensamento",
};

export default function ItemDrawer({
  type,
  selected,
  selectedCategory,
  onClose,
}: {
  type: "emotion" | "reaction" | "behavior" | "thought";
  selected?: ListItem;
  selectedCategory?: ListCategory;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<"closed" | "item" | "category">(
    selected ? "item" : selectedCategory ? "category" : "closed",
  );
  const readOnly = selected?.userId === null;
  const isCategory = mode === "category";
  const form = forms[isCategory ? "category" : type];
  const colors = useThemeColors();
  const { top } = useSafeAreaInsets();
  const { height } = useReanimatedKeyboardAnimation();
  const keyboardStyle = useAnimatedStyle(() => ({
    marginBottom: -height.value,
  }));
  const item = {
    emotion: useMutation(emotionMutations.create()),
    thought: useMutation(thoughtMutations.create()),
    reaction: useMutation(reactionMutations.create()),
    behavior: useMutation(behaviorMutations.create()),
  }[type];
  const update = {
    emotion: useMutation(emotionMutations.update()),
    thought: useMutation(thoughtMutations.update()),
    reaction: useMutation(reactionMutations.update()),
    behavior: useMutation(behaviorMutations.update()),
  }[type];
  const remove = {
    emotion: useMutation(emotionMutations.remove()),
    thought: useMutation(thoughtMutations.remove()),
    reaction: useMutation(reactionMutations.remove()),
    behavior: useMutation(behaviorMutations.remove()),
  }[type];
  const category = useMutation(categoryMutations.create());
  const updateCategory = useMutation(categoryMutations.update());
  const mutation = selected
    ? update
    : selectedCategory
      ? updateCategory
      : isCategory
        ? category
        : item;
  const { control, handleSubmit, reset } = useForm<{
    name: string;
    categoryId?: number | null;
  }>({
    resolver: zodResolver(form.schema),
    defaultValues: {
      name: selected?.name ?? selectedCategory?.name ?? "",
      categoryId: selected?.categoryId ?? null,
    },
  });

  const close = () => {
    Keyboard.dismiss();
    setMode("closed");
    reset();
    mutation.reset();
    onClose();
  };

  const submit = handleSubmit((data) => {
    if (readOnly || mutation.isPending) return;
    if (selected) {
      update.mutate({ id: selected.id, data }, { onSuccess: close });
    } else if (selectedCategory) {
      updateCategory.mutate(
        { id: selectedCategory.id, data: { name: data.name } },
        { onSuccess: close },
      );
    } else if (isCategory && type !== "thought") {
      category.mutate({ name: data.name, type }, { onSuccess: close });
    } else {
      item.mutate(data, { onSuccess: close });
    }
  });

  return (
    <HStack className="bg-card px-4 py-4 gap-2.5 flex-wrap">
      {type !== "thought" && (
        <Button
          size="md"
          variant="outline"
          className="grow basis-36 min-h-11 px-2"
          onPress={() => setMode("category")}
        >
          <ButtonIcon as={FolderPlus} />
          <ButtonText className="shrink text-[13px]">Nova categoria</ButtonText>
        </Button>
      )}
      <Button
        size="md"
        className="grow basis-36 min-h-11 px-2"
        onPress={() => setMode("item")}
      >
        <ButtonIcon as={PlusIcon} />
        <ButtonText className="shrink">{forms[type].title}</ButtonText>
      </Button>
      <Drawer isOpen={mode !== "closed"} onClose={close} anchor="bottom">
        <DrawerBackdrop />
        <Animated.View
          pointerEvents="box-none"
          style={[{ flex: 1, marginTop: top }, keyboardStyle]}
        >
          <DrawerContent
            style={{ height: "auto", maxHeight: "100%" }}
            className="p-4"
          >
            <DrawerBody
              className="my-0 shrink"
              keyboardShouldPersistTaps="handled"
            >
              <DrawerHeader className="pb-2">
                <Text weight="bold" size="lg" className="flex-1">
                  {readOnly
                    ? selected.name
                    : selected
                      ? editTitles[type]
                      : selectedCategory
                        ? "Editar categoria"
                        : form.title}
                </Text>
                <DrawerCloseButton accessibilityLabel="Fechar">
                  <X size={20} color={colors.mutedForeground} />
                </DrawerCloseButton>
              </DrawerHeader>
              {readOnly ? (
                <Text variant="secondary">
                  Este item é padrão do Kiga. Só é possível editar os itens que
                  você criou.
                </Text>
              ) : (
                <VStack space="md">
                  <Controller
                    control={control}
                    name="name"
                    render={({ field, fieldState }) => (
                      <VStack space="xs">
                        <Input isInvalid={fieldState.invalid}>
                          <InputField
                            autoFocus
                            placeholder={form.placeholder}
                            maxLength={
                              isCategory ? 30 : type === "thought" ? 120 : 40
                            }
                            value={field.value}
                            onChangeText={field.onChange}
                            onBlur={field.onBlur}
                            returnKeyType="done"
                            onSubmitEditing={submit}
                          />
                        </Input>
                        {fieldState.error && (
                          <Text variant="destructive">
                            {fieldState.error.message}
                          </Text>
                        )}
                      </VStack>
                    )}
                  />
                  {mode === "item" && type !== "thought" && (
                    <Controller
                      control={control}
                      name="categoryId"
                      render={({ field }) => (
                        <CategoryPicker
                          type={type}
                          value={field.value}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  )}
                  {mutation.isError && (
                    <Text variant="destructive">
                      Não foi possível salvar. Tente novamente.
                    </Text>
                  )}
                  <Button
                    size="md"
                    disabled={mutation.isPending}
                    onPress={submit}
                  >
                    <ButtonText>
                      {selected || selectedCategory
                        ? "Salvar alterações"
                        : form.submit}
                    </ButtonText>
                  </Button>
                  {selected && (
                    <Button
                      size="md"
                      variant="destructive"
                      disabled={remove.isPending}
                      onPress={() =>
                        remove.mutate([selected.id], { onSuccess: close })
                      }
                    >
                      <ButtonIcon as={Trash2} />
                      <ButtonText>Excluir</ButtonText>
                    </Button>
                  )}
                </VStack>
              )}
            </DrawerBody>
          </DrawerContent>
        </Animated.View>
      </Drawer>
    </HStack>
  );
}

function CategoryPicker({
  type,
  value,
  onChange,
}: {
  type: "emotion" | "reaction" | "behavior";
  value?: number | null;
  onChange: (id: number | null) => void;
}) {
  const { data: categories = [] } = useQuery(categoryQueries.list("", type));
  return (
    <VStack space="sm">
      <Text weight="medium">Categoria (opcional)</Text>
      <HStack className="flex-wrap gap-2">
        {categories.map(({ id, name }) => (
          <Button
            key={id}
            size="sm"
            variant={value === id ? "default" : "outline"}
            accessibilityState={{ selected: value === id }}
            onPress={() => onChange(value === id ? null : id)}
          >
            <ButtonText>{name}</ButtonText>
          </Button>
        ))}
      </HStack>
    </VStack>
  );
}
