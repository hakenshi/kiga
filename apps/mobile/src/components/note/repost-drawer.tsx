import { useRouter } from "expo-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import RevisitButton from "@/components/note/note-footer/revisit-button";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerItem,
} from "@/components/ui/drawer";
import { Text } from "@/components/ui/text";
import { Pencil, RefreshCcw } from "lucide-react-native";
import { noteMutations } from "@/queries/notes/mutations";
import { useNote } from "./note-context";

function RevisitAction({
  note,
  preview,
  onClose,
}: {
  note: NoteReply;
  preview: boolean;
  onClose: () => void;
}) {
  const revisit = useMutation(noteMutations.revisit());

  const handleSimpleRepost = () => {
    onClose();
    if (preview) return;
    revisit.mutate(note);
  };

  return (
    <DrawerItem
      icon={RefreshCcw}
      onPress={handleSimpleRepost}
    >
      Revisitar
    </DrawerItem>
  );
}

function QuoteAction({
  noteId,
  preview,
  onClose,
}: {
  noteId: number;
  preview: boolean;
  onClose: () => void;
}) {
  const router = useRouter();

  const handleQuote = () => {
    onClose();
    if (preview) return;
    router.push(`/home/repost-note/${noteId}`);
  };

  return (
    <DrawerItem
      icon={Pencil}
      onPress={handleQuote}
    >
      Citar nota
    </DrawerItem>
  );
}

export function RepostDrawer() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { note, preview } = useNote();

  return (
    <>
      <RevisitButton onPress={() => setOpen(true)} />
      <Drawer isOpen={open} onClose={close}>
        <DrawerContent>
          <DrawerHeader>
            <Text variant="heading" size="sm">
              Revisitar nota
            </Text>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <RevisitAction note={note} preview={preview} onClose={close} />
            <QuoteAction noteId={note.id} preview={preview} onClose={close} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </>
  );
}
