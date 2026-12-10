import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import RevisitButton from "@/components/note/note-footer/revisit-button";
import {
  Drawer,
  DrawerBackdrop,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
} from "@/components/ui/drawer";
import { Icon, CloseIcon } from "@/components/ui/icon";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { Pencil, RefreshCcw } from "lucide-react-native";
import { noteMutations } from "@/queries/notes/mutations";
import { useThemeColors } from "@/components/theme-provider";
import { useNote } from "./note-context";

function RevisitAction({ note, preview, onClose }: { note: NoteReply; preview: boolean; onClose: () => void }) {
  const revisit = useMutation(noteMutations.revisit());
  const colors = useThemeColors();

  const handleSimpleRepost = () => {
    onClose();
    if (preview) return;
    revisit.mutate(note);
  };

  return (
    <Pressable
      onPress={handleSimpleRepost}
      className="flex-row items-center gap-3.5 p-3.5 rounded-2xl active:bg-secondary"
    >
      <View className="w-10 h-10 rounded-full bg-secondary items-center justify-center">
        <RefreshCcw size={18} color={colors.secondaryForeground} />
      </View>
      <VStack className="flex-1">
        <Text variant="primary">
          Revisitar
        </Text>
        <Text variant="muted">
          Republica esta nota diretamente no feed
        </Text>
      </VStack>
    </Pressable>
  );
}

function QuoteAction({ noteId, preview, onClose }: { noteId: number; preview: boolean; onClose: () => void }) {
  const router = useRouter();
  const colors = useThemeColors();

  const handleQuote = () => {
    onClose();
    if (preview) return;
    router.push(`/home/repost-note/${noteId}`);
  };

  return (
    <Pressable
      onPress={handleQuote}
      className="flex-row items-center gap-3.5 p-3.5 rounded-2xl active:bg-secondary"
    >
      <View className="w-10 h-10 rounded-full bg-secondary items-center justify-center">
        <Pencil size={18} color={colors.secondaryForeground} />
      </View>
      <VStack className="flex-1">
        <Text variant="primary">
          Citar nota
        </Text>
        <Text variant="muted">
          Adicione uma reflexão sobre esta nota
        </Text>
      </VStack>
    </Pressable>
  );
}

export function RepostDrawer() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { note, preview } = useNote()

  return (
    <>
      <RevisitButton onPress={() => setOpen(true)} />
      <Drawer anchor="bottom" isOpen={open} onClose={close} size="sm">
        <DrawerBackdrop />
        <DrawerContent className="rounded-t-3xl h-auto">
          <DrawerHeader className="border-b border-border/85 pb-3">
            <Text variant="heading" size="sm">
              Revisitar nota
            </Text>
            <DrawerCloseButton>
              <Icon as={CloseIcon} className="stroke-muted-foreground" />
            </DrawerCloseButton>
          </DrawerHeader>
          <DrawerBody className="p-4 gap-2">
            <RevisitAction note={note} preview={preview} onClose={close} />
            <QuoteAction noteId={note.id} preview={preview} onClose={close} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
