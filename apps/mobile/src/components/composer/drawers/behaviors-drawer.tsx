import {
  ArrowUpDown,
  Check,
  FolderPlus,
  Footprints,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import { DraggableList } from "@/components/common/draggable-list";
import NavButton from "@/components/common/nav-button";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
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
import { getBehaviorIcon } from "@/lib/behavior-icons";
import { behaviorCreateFormSchema } from "@/lib/db/zod/schemas/behavior/index.schema";
import { categoryCreateFormSchema } from "@/lib/db/zod/schemas/category/index.schema";
import { toggleSelectedId } from "@/lib/utils";
import { behaviorMutations } from "@/queries/behaviors/mutations";
import { behaviorQueries } from "@/queries/behaviors/queries";
import { categoryMutations } from "@/queries/categories/mutations";
import { categoryQueries } from "@/queries/categories/queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, TextInput } from "react-native";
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

function getBehaviorItemClasses(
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
  report: string;
  onReportChange: (text: string) => void;
  onToggle: (id: number) => void;
  onRemove: (ids: number[]) => void;
}

export default function BehaviorsDrawer({
  selectedIds: selectedBehaviors,
  report,
  onReportChange,
  onToggle: toggleBehavior,
  onRemove,
}: Props) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const [activeForm, setActiveForm] = useState<ActiveForm>("none");
  const [isReordering, setIsReordering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { data: behaviors = [] } = useQuery({
    ...behaviorQueries.list(searchQuery),
    enabled: open,
  });
  const { data: uncategorized = [] } = useQuery({
    ...behaviorQueries.uncategorized(searchQuery),
    enabled: open,
  });
  const { data: categories = [] } = useQuery({
    ...categoryQueries.list("", "behavior"),
    enabled: open,
  });
  const createBehavior = useMutation(behaviorMutations.create());
  const createCategory = useMutation(categoryMutations.create());
  const deleteCategory = useMutation(categoryMutations.remove());
  const deleteBehaviors = useMutation(behaviorMutations.remove());
  const reorderBehaviors = useMutation(behaviorMutations.reorder());
  const isSelectionMode = deletingIds.length > 0;
  const itemForm = useForm<BehaviorCreateForm>({
    resolver: zodResolver(behaviorCreateFormSchema),
    defaultValues: { name: "", categoryId: null },
  });
  const categoryForm = useForm<{ name: string }>({
    resolver: zodResolver(categoryCreateFormSchema),
    defaultValues: { name: "" },
  });

  const toggleForm = (form: ActiveForm) => {
    setActiveForm((current) => (current === form ? "none" : form));
  };

  const onSubmitBehavior = (data: BehaviorCreateForm) => {
    createBehavior.mutate(data, {
      onSuccess: (behavior) => {
        toggleBehavior(behavior.id);
        itemForm.reset({ name: "", categoryId: data.categoryId ?? null });
        setActiveForm("none");
      },
    });
  };

  const onSubmitCategory = (data: { name: string }) => {
    createCategory.mutate(
      { ...data, type: "behavior" },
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

  const toggleDeleteId = (behaviorId: number) => {
    setDeletingIds((ids) => toggleSelectedId(ids, behaviorId));
  };

  const handleBehaviorPress = (behaviorId: number) => {
    if (isSelectionMode) {
      toggleDeleteId(behaviorId);
    } else {
      toggleBehavior(behaviorId);
    }
  };

  const handleDeleteSelected = () => {
    deleteBehaviors.mutate(deletingIds, {
      onSuccess: (_data, ids) => {
        onRemove(ids);
        setDeletingIds([]);
      },
    });
  };

  const handleOpen = () => {
    setSearchQuery("");
    setDeletingIds([]);
    setActiveForm("none");
    itemForm.reset({ name: "", categoryId: null });
    categoryForm.reset({ name: "" });
    setOpen(true);
  };

  return (
    <>
      <NavButton
        Icon={Footprints}
        badge={selectedBehaviors.length}
        onPress={handleOpen}
      >
        Comportamento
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
              <Text variant="heading">O que você fez naquela hora?</Text>
              <Text variant="secondary" size="xs">
                Registre suas ações e comportamentos
              </Text>
            </VStack>
            {!isSelectionMode && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ordenar comportamentos"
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
              placeholder="Buscar comportamento..."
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
                Novo comportamento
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
                            placeholder="Nome do novo comportamento..."
                            maxLength={40}
                            autoFocus
                            returnKeyType="done"
                            onSubmitEditing={itemForm.handleSubmit(
                              onSubmitBehavior,
                            )}
                          />
                        </Input>
                        <Button
                          size="sm"
                          rounding="lg"
                          className="h-10 px-4"
                          disabled={createBehavior.isPending}
                          onPress={itemForm.handleSubmit(onSubmitBehavior)}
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
                        {categories.map(({ id, name }) => {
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
                                {name}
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
            <VStack space="lg" className="pb-4">
              <VStack space="sm">
                <Text variant="secondary" weight="medium">
                  Conte o que você fez
                </Text>
                <TextInput
                  accessibilityLabel="Relato do comportamento"
                  value={report}
                  onChangeText={onReportChange}
                  placeholder="Descreva suas ações nesta nota..."
                  placeholderTextColor={colors.mutedForeground}
                  multiline
                  textAlignVertical="top"
                  className="min-h-28 rounded-xl border border-border/85 bg-card px-3.5 py-3 font-sans text-sm text-foreground"
                />
              </VStack>
              {uncategorized.length > 0 && (
                <VStack space="sm">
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
                      items={uncategorized}
                      rowHeight={44}
                      gap={6}
                      onDragStateChange={setIsDragging}
                      onReorder={(ids) => reorderBehaviors.mutate(ids)}
                      renderItem={(item, _idx, dragHandle) => {
                        const IconComponent = getBehaviorIcon(item.icon);
                        return (
                          <HStack className="flex-1 items-center rounded-xl px-2 border bg-card border-border/85 gap-1.5">
                            {dragHandle}
                            <IconComponent
                              size={14}
                              color={colors.mutedForeground}
                            />
                            <Text
                              numberOfLines={1}
                              variant="body"
                              className="flex-1"
                            >
                              {item.name}
                            </Text>
                          </HStack>
                        );
                      }}
                    />
                  ) : (
                    <HStack className="flex-wrap gap-2">
                      {uncategorized.map((item) => {
                        const isSelected = selectedBehaviors.includes(item.id);
                        const isMarkedForDelete = deletingIds.includes(item.id);
                        const itemClasses = getBehaviorItemClasses(
                          isSelected,
                          isMarkedForDelete,
                        );
                        const IconComponent = getBehaviorIcon(item.icon);
                        return (
                          <AnimatedPressable
                            key={item.id}
                            layout={PILL_LAYOUT}
                            onPress={() => handleBehaviorPress(item.id)}
                            onLongPress={() => toggleDeleteId(item.id)}
                            className={`flex-row items-center h-8.5 rounded-lg px-3 gap-1.5 border ${itemClasses.button}`}
                          >
                            {isSelected && !isMarkedForDelete ? (
                              <Animated.View key="check" entering={CHECK_ENTER}>
                                <Check size={14} color="#1E4E8C" />
                              </Animated.View>
                            ) : (
                              <IconComponent
                                size={14}
                                color={colors.mutedForeground}
                              />
                            )}
                            <Text {...itemClasses.text}>{item.name}</Text>
                          </AnimatedPressable>
                        );
                      })}
                    </HStack>
                  )}
                </VStack>
              )}
              {behaviors.map((category) => (
                <VStack key={category.id} space="sm">
                  <HStack className="justify-between items-center">
                    <Text variant="secondary" weight="medium">
                      {category.name}
                    </Text>
                    {category.userId !== null && (
                      <Pressable
                        onPress={() => handleDeleteCategory(category.id)}
                        hitSlop={8}
                      >
                        <Trash2 size={14} color={colors.destructive} />
                      </Pressable>
                    )}
                  </HStack>
                  {isReordering ? (
                    <DraggableList
                      items={category.behaviors}
                      rowHeight={44}
                      gap={6}
                      onDragStateChange={setIsDragging}
                      onReorder={(ids) => reorderBehaviors.mutate(ids)}
                      renderItem={(item, _idx, dragHandle) => {
                        const IconComponent = getBehaviorIcon(item.icon);
                        return (
                          <HStack className="flex-1 items-center rounded-xl px-2 border bg-card border-border/85 gap-1.5">
                            {dragHandle}
                            <IconComponent
                              size={14}
                              color={colors.mutedForeground}
                            />
                            <Text
                              numberOfLines={1}
                              variant="body"
                              className="flex-1"
                            >
                              {item.name}
                            </Text>
                          </HStack>
                        );
                      }}
                    />
                  ) : (
                    <HStack className="flex-wrap gap-2">
                      {category.behaviors.map((item) => {
                        const isSelected = selectedBehaviors.includes(item.id);
                        const isMarkedForDelete = deletingIds.includes(item.id);
                        const isDisabled =
                          isSelectionMode && item.userId === null;
                        const itemClasses = getBehaviorItemClasses(
                          isSelected,
                          isMarkedForDelete,
                        );
                        const IconComponent = getBehaviorIcon(item.icon);
                        return (
                          <AnimatedPressable
                            key={item.id}
                            layout={PILL_LAYOUT}
                            disabled={isDisabled}
                            onPress={() => handleBehaviorPress(item.id)}
                            onLongPress={
                              item.userId !== null
                                ? () => toggleDeleteId(item.id)
                                : undefined
                            }
                            className={`flex-row items-center h-8.5 rounded-lg px-3 gap-1.5 border ${itemClasses.button} ${isDisabled ? "opacity-40" : ""}`}
                          >
                            {isSelected && !isMarkedForDelete ? (
                              <Animated.View key="check" entering={CHECK_ENTER}>
                                <Check size={14} color="#1E4E8C" />
                              </Animated.View>
                            ) : (
                              <IconComponent
                                size={14}
                                color={colors.mutedForeground}
                              />
                            )}
                            <Text {...itemClasses.text}>{item.name}</Text>
                          </AnimatedPressable>
                        );
                      })}
                      {category.behaviors.length === 0 && (
                        <Text
                          variant="caption"
                          weight="normal"
                          className="italic"
                        >
                          Nenhum comportamento nesta categoria ainda.
                        </Text>
                      )}
                    </HStack>
                  )}
                </VStack>
              ))}
              {behaviors.length === 0 && uncategorized.length === 0 && (
                <Text variant="secondary">
                  Nenhum comportamento encontrado.
                </Text>
              )}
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
                    {selectedBehaviors.length === 0 && "Concluir"}
                    {selectedBehaviors.length > 0 &&
                      `Adicionar ${selectedBehaviors.length} comportamento${selectedBehaviors.length === 1 ? "" : "s"}`}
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
