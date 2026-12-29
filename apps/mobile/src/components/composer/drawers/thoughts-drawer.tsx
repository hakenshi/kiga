import { ArrowUpDown, Brain, Check, Plus, Search, Trash2, X } from "lucide-react-native";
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
import { thoughtCreateFormSchema } from "@/lib/db/zod/schemas/thought/index.schema";
import { toggleSelectedId } from "@/lib/utils";
import { thoughtMutations } from "@/queries/thoughts/mutations";
import { thoughtQueries } from "@/queries/thoughts/queries";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  LinearTransition,
  ReduceMotion,
  ZoomIn,
  ZoomOut,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const ROW_LAYOUT = LinearTransition.duration(180)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const CHECK_ENTER = ZoomIn.duration(150)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const CHECK_EXIT = ZoomOut.duration(120)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);
const FOOTER_ENTER = FadeIn.duration(180).reduceMotion(ReduceMotion.System);
const FOOTER_EXIT = FadeOut.duration(140).reduceMotion(ReduceMotion.System);

function getThoughtItemClasses(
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
      button: "bg-violet-100 border-violet-900",
      text: { variant: "body", color: "violet", weight: "medium" },
    };
  }
  return {
    button: "bg-card border-border/85",
    text: { variant: "body", weight: "normal" },
  };
}

interface Props {
  selectedIds: number[];
  onToggle: (id: number) => void;
  onRemove: (ids: number[]) => void;
}

export default function ThoughtsDrawer({
  onRemove,
  selectedIds: selectedThoughts,
  onToggle: toggleThought,
}: Props) {
  const colors = useThemeColors();
  const [open, setOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [deletingIds, setDeletingIds] = useState<number[]>([]);
  const [isReordering, setIsReordering] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const { data: thoughts = [] } = useQuery({
    ...thoughtQueries.list(searchQuery),
    enabled: open,
  });
  const createThought = useMutation(thoughtMutations.create());
  const deleteThoughts = useMutation(thoughtMutations.remove());
  const reorderThoughts = useMutation(thoughtMutations.reorder());
  const isSelectionMode = deletingIds.length > 0;
  const { control, handleSubmit, reset } = useForm<Pick<ThoughtInsert, "name">>(
    {
      resolver: zodResolver(thoughtCreateFormSchema),
      defaultValues: { name: "" },
    },
  );

  const toggleDeleteId = (thoughtId: number) => {
    setDeletingIds((ids) => toggleSelectedId(ids, thoughtId));
  };

  const handleThoughtPress = (thoughtId: number) => {
    if (isSelectionMode) {
      toggleDeleteId(thoughtId);
    } else {
      toggleThought(thoughtId);
    }
  };

  const handleDeleteSelected = () => {
    deleteThoughts.mutate(deletingIds, {
      onSuccess: (_data, ids) => {
        onRemove(ids);
        setDeletingIds([]);
      },
    });
  };

  const handleOpen = () => {
    setSearchQuery("");
    setDeletingIds([]);
    setIsReordering(false);
    reset({ name: "" });
    setOpen(true);
  };

  const onSubmitThought = (data: Pick<ThoughtInsert, "name">) => {
    createThought.mutate(data, {
      onSuccess: (thought) => {
        toggleThought(thought.id);
        setSearchQuery("");
        reset({ name: "" });
      },
    });
  };

  return (
    <>
      <NavButton
        Icon={Brain}
        badge={selectedThoughts.length}
        onPress={handleOpen}
      >
        Pensamentos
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
              <Text variant="heading">Pensamentos automáticos</Text>
              <Text variant="secondary" size="xs">
                O que passou pela sua mente neste momento?
              </Text>
            </VStack>
            {!isSelectionMode && thoughts.length > 1 && (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ordenar pensamentos"
                onPress={() => {
                  setSearchQuery("");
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
          <VStack
            space="xs"
            className="mb-3 p-3.5 rounded-xl bg-secondary border border-border/85"
          >
            <Text variant="secondary" size="xs" weight="medium">
              Novo pensamento desta nota:
            </Text>
            <Controller
              control={control}
              name="name"
              render={({ field, fieldState }) => (
                <FormControl isInvalid={Boolean(fieldState.error)}>
                  <HStack space="sm" className="items-center">
                    <Input className="flex-1 h-10 rounded-lg bg-card border-border/85 shadow-none px-3">
                      <InputField
                        value={field.value}
                        onChangeText={field.onChange}
                        onBlur={field.onBlur}
                        placeholder="Escreva um pensamento desta nota..."
                        maxLength={120}
                        returnKeyType="done"
                        onSubmitEditing={handleSubmit(onSubmitThought)}
                      />
                    </Input>
                    <Button
                      size="sm"
                      rounding="lg"
                      className="h-10 px-3.5"
                      disabled={createThought.isPending}
                      onPress={handleSubmit(onSubmitThought)}
                    >
                      <Plus size={14} color={colors.primaryForeground} />
                      <ButtonText>Adicionar</ButtonText>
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
          <Input className="h-11 rounded-xl bg-secondary border-transparent data-[focus=true]:bg-card data-[focus=true]:border-ring shadow-none px-3.5 mb-2">
            <Search size={18} color={colors.mutedForeground} />
            <InputField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar nas sugestões..."
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
                <X size={16} color={colors.mutedForeground} />
              </Pressable>
            )}
          </Input>
          <DrawerBody scrollEnabled={!isDragging}>
            {isReordering ? (
              <VStack className="pb-4">
                <DraggableList
                  items={thoughts}
                  rowHeight={48}
                  gap={6}
                  onDragStateChange={setIsDragging}
                  onReorder={(ids) => reorderThoughts.mutate(ids)}
                  renderItem={(item, _idx, dragHandle) => (
                    <HStack className="flex-1 items-center rounded-xl px-2 border bg-card border-border/85 gap-1">
                      {dragHandle}
                      <Text numberOfLines={1} variant="body" className="flex-1">
                        “{item.name}”
                      </Text>
                    </HStack>
                  )}
                />
              </VStack>
            ) : (
              <VStack space="xs" className="pb-4">
                {thoughts.map((item) => {
                  const isSelected = selectedThoughts.includes(item.id);
                  const isMarkedForDelete = deletingIds.includes(item.id);
                  const isDisabled = isSelectionMode && item.userId === null;
                  const itemClasses = getThoughtItemClasses(
                    isSelected,
                    isMarkedForDelete,
                  );
                  return (
                    <AnimatedPressable
                      key={item.id}
                      layout={ROW_LAYOUT}
                      disabled={isDisabled}
                      onPress={() => handleThoughtPress(item.id)}
                      onLongPress={
                        item.userId !== null
                          ? () => toggleDeleteId(item.id)
                          : undefined
                      }
                      className={`flex-row items-center rounded-xl px-3.5 py-3 gap-2.5 border ${itemClasses.button} ${isDisabled ? "opacity-40" : ""}`}
                    >
                      {isSelected && !isMarkedForDelete && (
                        <Animated.View entering={CHECK_ENTER} exiting={CHECK_EXIT}>
                          <Check size={16} color="#4B3B8F" />
                        </Animated.View>
                      )}
                      <Text {...itemClasses.text} className="flex-1">
                        “{item.name}”
                      </Text>
                    </AnimatedPressable>
                  );
                })}
                {thoughts.length === 0 && (
                  <Text variant="secondary">Nenhum pensamento encontrado.</Text>
                )}
              </VStack>
            )}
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
                    {selectedThoughts.length === 0 && "Concluir"}
                    {selectedThoughts.length > 0 &&
                      `Adicionar ${selectedThoughts.length} pensamento${selectedThoughts.length === 1 ? "" : "s"}`}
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
