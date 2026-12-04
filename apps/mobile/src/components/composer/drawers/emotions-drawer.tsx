import {
  Check,
  CornerDownLeft,
  Drama,
  FolderPlus,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import { Button, ButtonText } from "@/components/ui/button";
import NavButton from "@/components/common/nav-button";
import { Drawer, DrawerBackdrop, DrawerContent, DrawerHeader, DrawerCloseButton, DrawerBody, DrawerFooter } from "@/components/ui/drawer";
import { FormControl, FormControlError, FormControlErrorText } from "@/components/ui/form-control";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField } from "@/components/ui/input";
import { Text, type ITextProps } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { categoryCreateFormSchema } from "@/lib/db/zod/schemas/category/index.schema";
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
import { useSafeAreaInsets } from "react-native-safe-area-context";

type ActiveForm = "none" | "item" | "category";

function getEmotionItemClasses(isSelected: boolean, isMarkedForDelete: boolean): {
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
    button: "bg-white border-gray-200",
    text: { variant: "body" },
  };
}

interface Props {
  selectedIds: number[];
  onToggle: (id: number) => void;
  onRemove: (ids: number[]) => void;
}

export default function EmotionsDrawer({ selectedIds: selectedEmotions, onToggle: toggleEmotion, onRemove }: Props) {
  const { top, bottom } = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<ActiveForm>("none");
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const { data: emotions = [] } = useQuery({ ...emotionQueries.list(searchQuery), enabled: open });
  const { data: categories = [] } = useQuery({ ...categoryQueries.list("", "emotion"), enabled: open });
  const createCategory = useMutation(categoryMutations.create());
  const deleteCategory = useMutation(categoryMutations.remove());
  const deleteEmotions = useMutation(emotionMutations.remove());

  const itemForm = useForm<{ name: string; categoryName: string }>({
    defaultValues: { name: "", categoryName: "" },
  });
  const categoryForm = useForm<{ name: string }>({
    resolver: zodResolver(categoryCreateFormSchema),
    defaultValues: { name: "" },
  });
  const uncategorizedCustom: { id: number; name: string }[] = [];
  const isSelectionMode = deletingIds.length > 0;

  const toggleForm = (form: ActiveForm) => {
    setActiveForm(current => current === form ? "none" : form);
  };

  const onSubmitCategory = (data: { name: string }) => {
    createCategory.mutate({ ...data, type: "emotion" }, {
      onSuccess: category => {
        itemForm.setValue("categoryName", category.name);
        categoryForm.reset({ name: "" });
        setActiveForm("none");
      },
    });
  };

  const toggleDeleteId = (emotionId: number) => {
    setDeletingIds(ids => toggleSelectedId(ids, emotionId));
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
      <NavButton Icon={Drama} badge={selectedEmotions.length} onPress={() => {
        setSearchQuery("");
        setActiveForm("none");
        setDeletingIds([]);
        categoryForm.reset({ name: "" });
        setOpen(true);
      }}>
        Emoções
      </NavButton>
      <Drawer
        isOpen={open}
        onClose={() => setOpen(false)}
        size="full"
        anchor="bottom"
      >
        <DrawerBackdrop />
        <DrawerContent
          className="h-full rounded-none px-6 bg-white"
          style={{ paddingTop: top + 12, paddingBottom: bottom + 16 }}
        >
          <DrawerHeader className="pb-4 flex-row items-center gap-3">
            <DrawerCloseButton className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center p-0 active:opacity-75">
              <X size={18} color="#16181D" />
            </DrawerCloseButton>
            <VStack space="xs" className="flex-1">
              <Text variant="heading">
                O que você está sentindo?
              </Text>
              <Text variant="secondary" size="xs">
                Selecione ou crie emoções para esta nota
              </Text>
            </VStack>
          </DrawerHeader>

          <Input className="h-11 rounded-xl bg-gray-100 border-transparent data-[focus=true]:bg-white data-[focus=true]:border-zinc-900 shadow-none px-3.5 mb-2.5">
            <Search size={18} color="#9AA0AA" />
            <InputField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar emoção..."
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={16} color="#9AA0AA" />
              </Pressable>
            )}
          </Input>

          <HStack space="sm" className="mb-2">
            <Pressable
              onPress={() => toggleForm("item")}
              className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${activeForm === "item"
                ? "bg-zinc-900 border-zinc-900"
                : "bg-white border-gray-200"
                }`}
            >
              <Plus
                size={15}
                color={activeForm === "item" ? "#FFFFFF" : "#16181D"}
              />
              <Text
                variant="body"
                size="xs"
                weight="semibold"
                color={activeForm === "item" ? "white" : "zinc"}
              >
                Nova emoção
              </Text>
            </Pressable>

            <Pressable
              onPress={() => toggleForm("category")}
              className={`flex-1 h-10 rounded-xl flex-row items-center justify-center gap-1.5 border ${activeForm === "category"
                ? "bg-zinc-900 border-zinc-900"
                : "bg-white border-gray-200"
                }`}
            >
              <FolderPlus
                size={15}
                color={activeForm === "category" ? "#FFFFFF" : "#16181D"}
              />
              <Text
                variant="body"
                size="xs"
                weight="semibold"
                color={activeForm === "category" ? "white" : "zinc"}
              >
                Nova categoria
              </Text>
            </Pressable>
          </HStack>

          {activeForm === "item" && (
            <VStack
              space="sm"
              className="mb-3 p-3.5 rounded-xl bg-gray-100 border border-gray-200"
            >
              <Controller
                control={itemForm.control}
                name="name"
                render={({ field, fieldState }) => (
                  <FormControl isInvalid={Boolean(fieldState.error)}>
                    <HStack space="sm" className="items-center">
                      <Input className="flex-1 h-10 rounded-lg bg-white border-gray-200 shadow-none px-3">
                        <InputField
                          value={field.value}
                          onChangeText={field.onChange}
                          onBlur={field.onBlur}
                          placeholder="Nome da nova emoção..."
                          maxLength={40}
                          autoFocus
                          returnKeyType="done"
                          onSubmitEditing={() => console.log("refactoring")}
                        />
                      </Input>
                      <Button
                        size="sm"
                        rounding="lg"
                        className="h-10 px-4 bg-zinc-900"
                        disabled={itemForm.formState.isSubmitting}
                        onPress={() => console.log("refactoring")}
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
                name="categoryName"
                render={({ field }) => (
                  <VStack space="xs">
                    <Text variant="secondary" size="xs" weight="medium">
                      Categoria (opcional):
                    </Text>
                    <HStack className="flex-wrap gap-1.5">
                      {categories.map(({ id, name: catName }) => {
                        const isSelected = field.value === catName;
                        return (
                          <Pressable
                            key={id}
                            onPress={() => field.onChange(isSelected ? "" : catName)}
                            className={`flex-row items-center h-7 rounded-lg px-2.5 gap-1 border ${isSelected
                              ? "bg-blue-50 border-blue-900"
                              : "bg-white border-gray-200"
                              }`}
                          >
                            {isSelected && <Check size={12} color="#1E4E8C" />}
                            <Text
                              variant="body"
                              size="xs"
                              weight={isSelected ? "semibold" : "normal"}
                              color={isSelected ? "blue" : "zinc"}
                            >
                              {catName}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </HStack>
                  </VStack>
                )}
              />
            </VStack>
          )}

          {activeForm === "category" && (
            <VStack
              space="sm"
              className="mb-3 p-3.5 rounded-xl bg-gray-100 border border-gray-200"
            >
              <Controller
                control={categoryForm.control}
                name="name"
                render={({ field, fieldState }) => (
                  <FormControl isInvalid={Boolean(fieldState.error)}>
                    <HStack space="sm" className="items-center">
                      <Input className="flex-1 h-10 rounded-lg bg-white border-gray-200 shadow-none px-3">
                        <InputField
                          value={field.value}
                          onChangeText={field.onChange}
                          onBlur={field.onBlur}
                          placeholder="Nome da nova categoria..."
                          maxLength={30}
                          autoFocus
                          returnKeyType="done"
                          onSubmitEditing={categoryForm.handleSubmit(onSubmitCategory)}
                        />
                      </Input>
                      <Button
                        size="sm"
                        rounding="lg"
                        className="h-10 px-4 bg-zinc-900"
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
            {searchQuery.length > 0 && !hasEmotion(emotions, searchQuery) && (
              <VStack space="sm" className="mb-5">
                {emotions.length === 0 && (
                  <Text variant="secondary">
                    Nenhuma emoção com esse nome ainda.
                  </Text>
                )}
                <Pressable
                  onPress={() => console.log("refactoring")}
                  className="flex-row items-center h-14 rounded-xl border-2 border-zinc-900 px-3.5 gap-3 active:opacity-80"
                >
                  <View className="w-8 h-8 rounded-full bg-zinc-900 items-center justify-center">
                    <Plus size={16} color="#FFFFFF" />
                  </View>
                  <VStack className="flex-1">
                    <Text variant="heading" size="base">
                      Criar “{searchQuery}”
                    </Text>
                    <Text variant="secondary" size="xs">
                      Adicionar às suas emoções
                    </Text>
                  </VStack>
                  <CornerDownLeft size={18} color="#9AA0AA" />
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
                <HStack className="flex-wrap gap-2">
                  {uncategorizedCustom.map((item) => {
                    const isSelected = selectedEmotions.includes(item.id);
                    const isMarkedForDelete = deletingIds.includes(item.id);
                    const itemClasses = getEmotionItemClasses(isSelected, isMarkedForDelete);

                    return (
                      <Pressable
                        key={item.id}
                        onPress={() => handleEmotionPress(item.id)}
                        onLongPress={() => toggleDeleteId(item.id)}
                        className={`flex-row items-center h-8.5 rounded-lg px-3 gap-1.5 border ${itemClasses.button}`}
                      >
                        {isSelected && !isMarkedForDelete && (
                          <Check size={14} color="#1E4E8C" />
                        )}
                        <Text {...itemClasses.text}>
                          {item.name}
                        </Text>
                      </Pressable>
                    );
                  })}
                </HStack>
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
                          onPress={() => deleteCategory.mutate(cat.id)}
                          hitSlop={8}
                        >
                          <Trash2 size={14} color="#ef4444" />
                        </Pressable>
                      </HStack>
                    )}
                  </HStack>
                  <HStack className="flex-wrap gap-2">
                    {cat.emotions.map((item) => {
                      const isSelected = selectedEmotions.includes(item.id);
                      const isMarkedForDelete = deletingIds.includes(item.id);
                      const isDisabled = isSelectionMode && item.userId === null;
                      const itemClasses = getEmotionItemClasses(isSelected, isMarkedForDelete);

                      return (
                        <Pressable
                          key={item.id}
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
                            <Check size={14} color="#1E4E8C" />
                          )}
                          <Text {...itemClasses.text}>
                            {item.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                    {cat.emotions.length === 0 && (
                      <Text variant="caption" weight="normal" className="italic">
                        Nenhuma emoção nesta categoria ainda.
                      </Text>
                    )}
                  </HStack>
                </VStack>
              ))}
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
                  <Trash2 size={16} color="#fafafa" />
                  <ButtonText>Excluir ({deletingIds.length})</ButtonText>
                </Button>
              </HStack>
            )}
            {!isSelectionMode && (
              <Button
                rounding="2xl"
                className="w-full h-13 bg-zinc-900"
                onPress={() => setOpen(false)}
              >
                <ButtonText className="text-base font-semibold text-white">
                  {selectedEmotions.length === 0 && "Concluir"}
                  {selectedEmotions.length > 0 &&
                    `Adicionar ${selectedEmotions.length} ${selectedEmotions.length === 1 ? "emoção" : "emoções"}`}
                </ButtonText>
              </Button>
            )}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
