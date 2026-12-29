import {
  ArrowUpDown,
  Check,
  CornerDownLeft,
  Drama,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import { DraggableList } from "@/components/common/draggable-list";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import NavButton from "@/components/common/nav-button";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerCloseButton,
  DrawerBody,
  DrawerFooter,
} from "@/components/ui/drawer";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
} from "@/components/ui/form-control";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Text, type ITextProps } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { categoryCreateFormSchema } from "@/lib/db/zod/schemas/category/index.schema";
import { emotionCreateFormSchema } from "@/lib/db/zod/schemas/emotion/index.schema";
import { toggleSelectedId } from "@/lib/utils";
import { categoryMutations } from "@/queries/categories/mutations";
import { categoryQueries } from "@/queries/categories/queries";
import { emotionMutations } from "@/queries/emotions/mutations";
import { emotionQueries, hasEmotion } from "@/queries/emotions/queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInUp,
  FadeOut,
  FadeOutUp,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const PILL_LAYOUT = LinearTransition.duration(180)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const CHECK_ENTER = ZoomIn.duration(150)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const CHECK_EXIT = ZoomOut.duration(120)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const FORM_ENTER = FadeInUp.duration(200)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const FORM_EXIT = FadeOutUp.duration(160)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const FOOTER_ENTER = FadeIn.duration(180).reduceMotion(ReduceMotion.System);
const FOOTER_EXIT = FadeOut.duration(140).reduceMotion(ReduceMotion.System);

type ActiveForm = "none" | "item" | "category";

function getEmotionItemClasses(
  isSelected: boolean,
  isMarkedForDelete: boolean,
): {
  button: string;
  text: ITextProps;
} {
  if (isMarkedForDelete) {
    return {
      button: "bg-destructive/10 border-destructive",
      text: { variant: "destructive", weight: "semibold" },
    };
  }
  if (isSelected) {
    return {
      button: "bg-blue-50 border-blue-50",
      text: { variant: "body", color: "blue", weight: "semibold" },
    };
  }
  return {
    button: "bg-card border-border/85",
    text: { variant: "body" },
  };
}

interface Props {
  selectedIds: number[];
  onToggle: (id: number) => void;
  onRemove: (ids: number[]) => void;
}

export default function EmotionsDrawer({
  selectedIds: selectedEmotions,
  onToggle: toggleEmotion,
  onRemove,
}: Props) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<ActiveForm>("none");
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isReordering, setIsReordering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const { data: emotions = [] } = useQuery({
    ...emotionQueries.list(searchQuery),
    enabled: open,
  });
  const { data: uncategorizedCustom = [] } = useQuery({
    ...emotionQueries.uncategorized(searchQuery),
    enabled: open,
  });
  const { data: categories = [] } = useQuery({
    ...categoryQueries.list("", "emotion"),
    enabled: open,
  });
  const createCategory = useMutation(categoryMutations.create());
  const deleteCategory = useMutation(categoryMutations.remove());
  const createEmotion = useMutation(emotionMutations.create());
  const deleteEmotions = useMutation(emotionMutations.remove());
  const reorderEmotions = useMutation(emotionMutations.reorder());

  const itemForm = useForm<Pick<EmotionInsert, "name" | "categoryId">>({
    resolver: zodResolver(emotionCreateFormSchema),
    defaultValues: { name: "", categoryId: null },
  });
  const categoryForm = useForm<{ name: string }>({
    resolver: zodResolver(categoryCreateFormSchema),
    defaultValues: { name: "" },
  });
  const isSelectionMode = deletingIds.length > 0;

  const toggleForm = (form: ActiveForm) => {
    setActiveForm((current) => (current === form ? "none" : form));
  };

  const onSubmitEmotion = (
    data: Pick<EmotionInsert, "name" | "categoryId">,
  ) => {
    createEmotion.mutate(data, {
      onSuccess: (emotion) => {
        toggleEmotion(emotion.id);
        itemForm.reset({ name: "", categoryId: data.categoryId ?? null });
        setActiveForm("none");
      },
    });
  };

  const handleInstantCreate = () => {
    const name = searchQuery.trim();
    if (!name) return;
    createEmotion.mutate(
      { name, categoryId: null },
      {
        onSuccess: (emotion) => {
          toggleEmotion(emotion.id);
          setSearchQuery("");
        },
      },
    );
  };

  const onSubmitCategory = (data: { name: string }) => {
    createCategory.mutate(
      { ...data, type: "emotion" },
      {
        onSuccess: (category) => {
          itemForm.setValue("categoryId", category.id);
          categoryForm.reset({ name: "" });
          setActiveForm("none");
        },
      },
    );
  };

  const handleDeleteCategory = (categoryId: number) => {
    deleteCategory.mutate(categoryId, {
      onSuccess: () => itemForm.setValue("categoryId", null),
    });
  };

  const toggleDeleteId = (emotionId: number) => {
    setDeletingIds((ids) => toggleSelectedId(ids, emotionId));
  };

  const handleEmotionPress = (emotionId: number) => {
    if (isSelectionMode) {
      toggleDeleteId(emotionId);
    } else {
      toggleEmotion(emotionId);
    }
  };

  const handleDeleteSelected = () => {
    deleteEmotions.mutate(deletingIds, {
      onSuccess: (_data, ids) => {
        onRemove(ids);
        setDeletingIds([]);
      },
    });
  };

  return (
    <>
      <NavButton
        Icon={Drama}
        badge={selectedEmotions.length}
        onPress={() => {
          setSearchQuery("");
          setActiveForm("none");
          setDeletingIds([]);
          itemForm.reset({ name: "", categoryId: null });
          categoryForm.reset({ name: "" });
          setOpen(true);
        }}
      >
        Emoções
      </NavButton>
      <Drawer
        isOpen={open}
        onClose={() => setOpen(false)}
        size="full"
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerCloseButton />
            <VStack space="xs" className="flex-1">
              <Text variant="heading">O que você está sentindo?</Text>
              <Text variant="secondary" size="xs">
                Selecione ou crie emoções para esta nota
              </Text>
            </VStack>
            {!isSelectionMode && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ordenar emoções"
                onPress={() => {
                  setSearchQuery("");
                  setActiveForm("none");
                  setIsReordering((prev) => !prev);
                }}
                className={`w-10 h-10 rounded-full items-center justify-center ${
                  isReordering ? "bg-primary" : "bg-secondary"
                }`}
              >
                <ArrowUpDown
                  size={16}
                  color={
                    isReordering ? colors.primaryForeground : colors.foreground
                  }
                />
              </Pressable>
            )}
          </DrawerHeader>

          <Input className="h-11 rounded-xl bg-secondary border-transparent data-[focus=true]:bg-card data-[focus=true]:border-ring shadow-none px-3.5 mb-2.5">
            <Search size={18} color={colors.mutedForeground} />
            <InputField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar emoção..."
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={16} color={colors.mutedForeground} />
              </Pressable>
            )}
          </Input>

          <HStack space="sm" className="mb-2">
            <Pressable
              onPress={() => toggleForm("item")}
              className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${activeForm === "item"
                  ? "bg-primary border-primary"
                  : "bg-card border-border/85"
                }`}
            >
              <Plus
                size={15}
                color={
                  activeForm === "item"
                    ? colors.primaryForeground
                    : colors.foreground
                }
              />
              <Text
                variant="body"
                size="xs"
                weight="semibold"
                className={
                  activeForm === "item"
                    ? "text-primary-foreground"
                    : "text-foreground"
                }
              >
                Nova emoção
              </Text>
            </Pressable>

            <Pressable
              onPress={() => toggleForm("category")}
              className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${activeForm === "category"
                  ? "bg-primary border-primary"
                  : "bg-card border-border/85"
                }`}
            >
              <FolderPlus
                size={15}
                color={
                  activeForm === "category"
                    ? colors.primaryForeground
                    : colors.foreground
                }
              />
              <Text
                variant="body"
                size="xs"
                weight="semibold"
                className={
                  activeForm === "category"
                    ? "text-primary-foreground"
                    : "text-foreground"
                }
              >
                Nova categoria
              </Text>
            </Pressable>
          </HStack>

          {activeForm === "item" && (
            <Animated.View
              key="item-form"
              entering={FORM_ENTER}
              exiting={FORM_EXIT}
              layout={PILL_LAYOUT}
            >
              <VStack
                space="sm"
                className="mb-3 p-3.5 rounded-xl bg-secondary border border-border/85"
              >
                <Controller
                  control={itemForm.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <FormControl isInvalid={Boolean(fieldState.error)}>
                      <HStack space="sm" className="items-center">
                        <Input className="flex-1 h-10 rounded-lg bg-card border-border/85 shadow-none px-3">
                          <InputField
                            value={field.value}
                            onChangeText={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="Nome da nova emoção..."
                            maxLength={40}
                            autoFocus
                            returnKeyType="done"
                            onSubmitEditing={itemForm.handleSubmit(
                              onSubmitEmotion,
                            )}
                          />
                        </Input>
                        <Button
                          size="sm"
                          rounding="lg"
                          className="h-10 px-4"
                          disabled={createEmotion.isPending}
                          onPress={itemForm.handleSubmit(onSubmitEmotion)}
                        >
                          <ButtonText>Criar</ButtonText>
                        </Button>
                      </HStack>
                      <FormControlError>
                        <FormControlErrorText>
                          {fieldState.error?.message}
                        </FormControlErrorText>
                      </FormControlError>
                    </FormControl>
                  )}
                />

                <Controller
                  control={itemForm.control}
                  name="categoryId"
                  render={({ field }) => (
                    <VStack space="xs">
                      <Text variant="secondary" size="xs" weight="medium">
                        Categoria (opcional):
                      </Text>
                      <HStack className="flex-wrap gap-1.5">
                        {categories.map(({ id, name: catName }) => {
                          const isSelected = field.value === id;
                          return (
                            <AnimatedPressable
                              key={id}
                              layout={PILL_LAYOUT}
                              onPress={() =>
                                field.onChange(isSelected ? null : id)
                              }
                              className={`flex-row items-center h-7 rounded-lg px-2.5 gap-1 border ${isSelected
                                  ? "bg-blue-50 border-blue-900"
                                  : "bg-card border-border/85"
                                }`}
                            >
                              {isSelected && (
                                <Animated.View
                                  entering={CHECK_ENTER}
                                  exiting={CHECK_EXIT}
                                >
                                  <Check size={12} color="#1E4E8C" />
                                </Animated.View>
                              )}
                              <Text
                                variant="body"
                                size="xs"
                                weight={isSelected ? "semibold" : "normal"}
                                color={isSelected ? "blue" : undefined}
                              >
                                {catName}
                              </Text>
                            </AnimatedPressable>
                          );
                        })}
                      </HStack>
                    </VStack>
                  )}
                />
              </VStack>
            </Animated.View>
          )}

          {activeForm === "category" && (
            <Animated.View
              key="category-form"
              entering={FORM_ENTER}
              exiting={FORM_EXIT}
              layout={PILL_LAYOUT}
            >
              <VStack
                space="sm"
                className="mb-3 p-3.5 rounded-xl bg-secondary border border-border/85"
              >
                <Controller
                  control={categoryForm.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <FormControl isInvalid={Boolean(fieldState.error)}>
                      <HStack space="sm" className="items-center">
                        <Input className="flex-1 h-10 rounded-lg bg-card border-border/85 shadow-none px-3">
                          <InputField
                            value={field.value}
                            onChangeText={field.onChange}
                            onBlur={field.onBlur}
                            placeholder="Nome da nova categoria..."
                            maxLength={30}
                            autoFocus
                            returnKeyType="done"
                            onSubmitEditing={categoryForm.handleSubmit(
                              onSubmitCategory,
                            )}
                          />
                        </Input>
                        <Button
                          size="sm"
                          rounding="lg"
                          className="h-10 px-4"
                          disabled={createCategory.isPending}
                          onPress={categoryForm.handleSubmit(onSubmitCategory)}
                        >
                          <ButtonText>Criar</ButtonText>
                        </Button>
                      </HStack>
                      <FormControlError>
                        <FormControlErrorText>
                          {fieldState.error?.message}
                        </FormControlErrorText>
                      </FormControlError>
                    </FormControl>
                  )}
                />
              </VStack>
            </Animated.View>
          )}

          <DrawerBody scrollEnabled={!isDragging}>
            {searchQuery.trim().length > 0 &&
              !hasEmotion(emotions, searchQuery, uncategorizedCustom) && (
                <VStack space="sm" className="mb-5">
                  {emotions.length === 0 &&
                    uncategorizedCustom.length === 0 && (
                      <Text variant="secondary">
                        Nenhuma emoção com esse nome ainda.
                      </Text>
                    )}
                  <Pressable
                    disabled={createEmotion.isPending}
                    onPress={handleInstantCreate}
                    className="flex-row items-center h-14 rounded-xl border-2 border-primary px-3.5 gap-3 active:opacity-80"
                  >
                    <View className="w-8 h-8 rounded-full bg-primary items-center justify-center">
                      <Plus size={16} color={colors.primaryForeground} />
                    </View>
                    <VStack className="flex-1">
                      <Text variant="heading" size="base">
                        Criar “{searchQuery.trim()}”
                      </Text>
                      <Text variant="secondary" size="xs">
                        Adicionar às suas emoções
                      </Text>
                    </VStack>
                    <CornerDownLeft size={18} color={colors.mutedForeground} />
                  </Pressable>
                </VStack>
              )}

            {uncategorizedCustom.length > 0 && (
              <VStack className="mb-5" space="sm">
                <HStack className="justify-between items-end">
                  <Text variant="secondary" weight="medium">
                    Sem categoria
                  </Text>
                  <Text
                    variant={isSelectionMode ? "destructive" : "caption"}
                    size="xs"
                    weight={isSelectionMode ? "medium" : "normal"}
                  >
                    {isSelectionMode
                      ? `${deletingIds.length} selecionada(s)`
                      : "Segure para excluir"}
                  </Text>
                </HStack>
                {isReordering ? (
                  <DraggableList
                    items={uncategorizedCustom}
                    rowHeight={44}
                    gap={6}
                    onDragStateChange={setIsDragging}
                    onReorder={(ids) => reorderEmotions.mutate(ids)}
                    renderItem={(item, _idx, dragHandle) => (
                      <HStack className="flex-1 items-center rounded-xl px-2 border bg-card border-border/85 gap-1">
                        {dragHandle}
                        <Text numberOfLines={1} variant="body" className="flex-1">
                          {item.name}
                        </Text>
                      </HStack>
                    )}
                  />
                ) : (
                  <HStack className="flex-wrap gap-2">
                    {uncategorizedCustom.map((item) => {
                      const isSelected = selectedEmotions.includes(item.id);
                      const isMarkedForDelete = deletingIds.includes(item.id);
                      const itemClasses = getEmotionItemClasses(
                        isSelected,
                        isMarkedForDelete,
                      );

                      return (
                        <AnimatedPressable
                          key={item.id}
                          layout={PILL_LAYOUT}
                          onPress={() => handleEmotionPress(item.id)}
                          onLongPress={() => toggleDeleteId(item.id)}
                          className={`flex-row items-center h-8.5 rounded-lg px-3 gap-1.5 border ${itemClasses.button}`}
                        >
                          {isSelected && !isMarkedForDelete && (
                            <Animated.View
                              entering={CHECK_ENTER}
                              exiting={CHECK_EXIT}
                            >
                              <Check size={14} color="#1E4E8C" />
                            </Animated.View>
                          )}
                          <Text {...itemClasses.text}>{item.name}</Text>
                        </AnimatedPressable>
                      );
                    })}
                  </HStack>
                )}
              </VStack>
            )}

            <VStack space="lg" className="pb-4">
              {emotions.map((cat) => (
                <VStack key={cat.id} space="sm">
                  <HStack className="justify-between items-center">
                    <Text variant="secondary" weight="medium">
                      {cat.name}
                    </Text>
                    {cat.userId !== null && (
                      <HStack space="sm" className="items-center">
                        <Text variant="caption" weight="normal">
                          Criada por você
                        </Text>
                        <Pressable
                          onPress={() => handleDeleteCategory(cat.id)}
                          hitSlop={8}
                        >
                          <Trash2 size={14} color="#ef4444" />
                        </Pressable>
                      </HStack>
                    )}
                  </HStack>
                  {isReordering ? (
                    <DraggableList
                      items={cat.emotions}
                      rowHeight={44}
                      gap={6}
                      onDragStateChange={setIsDragging}
                      onReorder={(ids) => reorderEmotions.mutate(ids)}
                      renderItem={(item, _idx, dragHandle) => (
                        <HStack className="flex-1 items-center rounded-xl px-2 border bg-card border-border/85 gap-1">
                          {dragHandle}
                          <Text
                            numberOfLines={1}
                            variant="body"
                            className="flex-1"
                          >
                            {item.name}
                          </Text>
                        </HStack>
                      )}
                    />
                  ) : (
                    <HStack className="flex-wrap gap-2">
                      {cat.emotions.map((item) => {
                        const isSelected = selectedEmotions.includes(item.id);
                        const isMarkedForDelete = deletingIds.includes(item.id);
                        const isDisabled =
                          isSelectionMode && item.userId === null;
                        const itemClasses = getEmotionItemClasses(
                          isSelected,
                          isMarkedForDelete,
                        );

                        return (
                          <AnimatedPressable
                            key={item.id}
                            layout={PILL_LAYOUT}
                            disabled={isDisabled}
                            onPress={() => handleEmotionPress(item.id)}
                            onLongPress={
                              item.userId !== null
                                ? () => toggleDeleteId(item.id)
                                : undefined
                            }
                            className={`flex-row items-center h-8.5 rounded-lg px-3 gap-1.5 border ${itemClasses.button} ${isDisabled ? "opacity-40" : ""}`}
                          >
                            {isSelected && !isMarkedForDelete && (
                              <Animated.View
                                entering={CHECK_ENTER}
                                exiting={CHECK_EXIT}
                              >
                                <Check size={14} color="#1E4E8C" />
                              </Animated.View>
                            )}
                            <Text {...itemClasses.text}>{item.name}</Text>
                          </AnimatedPressable>
                        );
                      })}
                      {cat.emotions.length === 0 && (
                        <Text
                          variant="caption"
                          weight="normal"
                          className="italic"
                        >
                          Nenhuma emoção nesta categoria ainda.
                        </Text>
                      )}
                    </HStack>
                  )}
                </VStack>
              ))}
            </VStack>
          </DrawerBody>

          <DrawerFooter className="min-h-15">
            {isSelectionMode ? (
              <Animated.View
                key="delete-footer"
                entering={FOOTER_ENTER}
                exiting={FOOTER_EXIT}
                className="w-full"
              >
                <HStack space="sm" className="w-full">
                  <Button
                    variant="outline"
                    rounding="2xl"
                    className="flex-1 h-13"
                    onPress={() => setDeletingIds([])}
                  >
                    <ButtonText>Cancelar</ButtonText>
                  </Button>
                  <Button
                    variant="destructive"
                    rounding="2xl"
                    className="flex-1 h-13"
                    onPress={handleDeleteSelected}
                  >
                    <Trash2 size={16} color={colors.destructiveForeground} />
                    <ButtonText>Excluir ({deletingIds.length})</ButtonText>
                  </Button>
                </HStack>
              </Animated.View>
            ) : (
              <Animated.View
                key="normal-footer"
                entering={FOOTER_ENTER}
                exiting={FOOTER_EXIT}
                className="w-full"
              >
                <Button
                  rounding="2xl"
                  className="w-full h-13"
                  onPress={() => setOpen(false)}
                >
                  <ButtonText className="text-base font-semibold">
                    {selectedEmotions.length === 0 && "Concluir"}
                    {selectedEmotions.length > 0 &&
                      `Adicionar ${selectedEmotions.length} ${selectedEmotions.length === 1 ? "emoção" : "emoções"}`}
                  </ButtonText>
                </Button>
              </Animated.View>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
