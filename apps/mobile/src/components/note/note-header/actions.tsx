import {
  Drawer,
  DrawerBackdrop,
  DrawerContent,
  DrawerHeader,
  DrawerCloseButton,
  DrawerBody,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
import { CloseIcon, Icon } from "@/components/ui/icon";
import { useMutation } from "@tanstack/react-query";
import { noteMutations } from "@/queries/notes/mutations";
import { useRouter } from "expo-router";
import {
  EllipsisVerticalIcon,
  Eye,
  ReplyIcon,
  HeartIcon,
  PinIcon,
  PencilIcon,
  TrashIcon,
} from "lucide-react-native";
import { useState } from "react";
import { Text } from "@/components/ui/text";
import { Pressable } from "react-native";
import { useThemeColors } from "@/components/theme/theme-provider";
import { useNote } from "../note-context";
import MoodTags from "../note-body/note-tags/mood-tags";
export default function Actions() {
  const { note, preview, onPreviewUpdate } = useNote();
  const colors = useThemeColors();
  const update = useMutation(noteMutations.update());
  const remove = useMutation(noteMutations.delete());
  const { id: noteId, liked, fixed } = note;
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const navigate = () => {
    setOpen(false);
    if (preview) return;
    router.push(`/home/edit-note/${noteId}`);
  };
  return (
    <>
      <HStack className="items-center gap-1.5">
        <MoodTags />
        <Pressable
          hitSlop={8}
          className="justify-center items-center w-8 h-8 rounded-full active:bg-secondary"
          onPress={() => setOpen(true)}
        >
          <EllipsisVerticalIcon size={16} color={colors.mutedForeground} />
        </Pressable>
      </HStack>

      {open && (
        <Drawer
          anchor="bottom"
          isOpen={open}
          onClose={() => setOpen(false)}
          size="md"
        >
          <DrawerBackdrop />
          <DrawerContent className="rounded-t-3xl h-auto">
            <DrawerHeader>
              <DrawerCloseButton>
                <Icon as={CloseIcon} className="stroke-foreground" />
              </DrawerCloseButton>
            </DrawerHeader>
            <DrawerBody className="gap-1 pb-2">
              <Pressable
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  router.push({
                    pathname: "/home/view-note",
                    params: { noteId },
                  });
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <Eye size={20} color={colors.mutedForeground} />
                <Text variant="primary">Visualizar nota</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  router.push(`/home/reply-note/${noteId}`);
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <ReplyIcon size={20} color={colors.mutedForeground} />
                <Text variant="primary">Continuar</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (preview) {
                    onPreviewUpdate({ liked: !liked });
                    return;
                  }
                  update.mutate({ noteId, data: { liked: !liked } });
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <HeartIcon
                  fill={liked ? colors.destructive : "none"}
                  strokeWidth={liked ? 0 : 2}
                  size={20}
                  color={liked ? colors.destructive : colors.mutedForeground}
                />
                <Text variant="primary">
                  {liked ? "Remover dos guardados" : "Guardar"}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  if (preview) {
                    onPreviewUpdate({ fixed: !fixed });
                    return;
                  }
                  update.mutate({ noteId, data: { fixed: !fixed } });
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <PinIcon size={20} color={colors.mutedForeground} />
                <Text variant="primary">{fixed ? "Desfixar" : "Fixar"}</Text>
              </Pressable>
              <Pressable
                onPress={navigate}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <PencilIcon size={20} color={colors.mutedForeground} />
                <Text variant="primary">Editar</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  remove.mutate(noteId);
                }}
                className="flex-row items-center gap-3 p-4 active:bg-secondary rounded-xl"
              >
                <TrashIcon size={20} color={colors.destructive} />
                <Text variant="destructive" weight="semibold">
                  Excluir
                </Text>
              </Pressable>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}
