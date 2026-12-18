import {
  Check,
  FolderPlus,
  Footprints,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import NavButton from "@/components/common/nav-button";
import { useThemeColors } from "@/components/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBackdrop,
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
import { categoryCreateFormSchema } from "@/lib/db/zod/schemas/category/index.schema";
import { toggleSelectedId } from "@/lib/utils";
import { behaviorMutations } from "@/queries/behaviors/mutations";
import { behaviorQueries } from "@/queries/behaviors/queries";
import { categoryMutations } from "@/queries/categories/mutations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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
  const { top, bottom } = useSafeAreaInsets();
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const { data: behaviors = [] } = useQuery({
    ...behaviorQueries.list(searchQuery),
    enabled: open,
  });
  const createCategory = useMutation(categoryMutations.create());
  const deleteCategory = useMutation(categoryMutations.remove());
  const deleteBehaviors = useMutation(behaviorMutations.remove());
  const isSelectionMode = deletingIds.length > 0;
  const categoryForm = useForm<{ name: string }>({
    resolver: zodResolver(categoryCreateFormSchema),
    defaultValues: { name: "" },
  });

  const onSubmitCategory = (data: { name: string }) => {
    createCategory.mutate(
      { ...data, type: "behavior" },
      {
        onSuccess: () => {
          categoryForm.reset({ name: "" });
          setShowCategoryForm(false);
        },
      },
    );
  };

  const handleDeleteCategory = (categoryId: number, behaviorIds: number[]) => {
    deleteCategory.mutate(categoryId, {
      onSuccess: () => {
        if (behaviorIds.length > 0) {
          onRemove(behaviorIds);
          setDeletingIds((ids) =>
            ids.filter((id) => !behaviorIds.includes(id)),
          );
        }
      },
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
    setShowCategoryForm(false);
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
        anchor="bottom"
      >
        <DrawerBackdrop />
        <DrawerContent
          className="h-full rounded-none px-6 bg-background"
          style={{ paddingTop: top + 12, paddingBottom: bottom + 16 }}
        >
          <DrawerHeader className="pb-4 flex-row items-center gap-3">
            <DrawerCloseButton className="w-10 h-10 rounded-full bg-secondary items-center justify-center p-0 active:opacity-75">
              <X size={18} color={colors.foreground} />
            </DrawerCloseButton>
            <VStack space="xs" className="flex-1">
              <Text variant="heading">O que você fez naquela hora?</Text>
              <Text variant="secondary" size="xs">
                Registre suas ações e comportamentos
              </Text>
            </VStack>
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
          <Button
            variant="outline"
            rounding="xl"
            className="h-10 mb-2"
            onPress={() => setShowCategoryForm((show) => !show)}
          >
            <FolderPlus size={15} color={colors.foreground} />
            <ButtonText>Nova categoria</ButtonText>
          </Button>
          {showCategoryForm && (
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
          )}
          <DrawerBody
            className="flex-1 mt-2 mb-2"
            showsVerticalScrollIndicator={false}
          >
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
              {behaviors.map((category) => (
                <VStack key={category.id} space="sm">
                  <HStack className="justify-between items-center">
                    <Text variant="secondary" weight="medium">
                      {category.name}
                    </Text>
                    {category.userId !== null && (
                      <Pressable
                        onPress={() =>
                          handleDeleteCategory(
                            category.id,
                            category.behaviors.map((b) => b.id),
                          )
                        }
                        hitSlop={8}
                      >
                        <Trash2 size={14} color={colors.destructive} />
                      </Pressable>
                    )}
                  </HStack>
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
                        <Pressable
                          key={item.id}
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
                            <Check size={14} color="#1E4E8C" />
                          ) : (
                            <IconComponent
                              size={14}
                              color={colors.mutedForeground}
                            />
                          )}
                          <Text {...itemClasses.text}>{item.content}</Text>
                        </Pressable>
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
                </VStack>
              ))}
              {behaviors.length === 0 && (
                <Text variant="secondary">
                  Nenhum comportamento encontrado.
                </Text>
              )}
            </VStack>
          </DrawerBody>
          <DrawerFooter className="pt-2">
            {isSelectionMode && (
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
            )}
            {!isSelectionMode && (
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
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
