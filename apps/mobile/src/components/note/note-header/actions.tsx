import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerItem,
} from "@/components/ui/drawer";
import { HStack } from "@/components/ui/hstack";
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
import { useEffect, useRef, useState } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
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
  const heartScale = useSharedValue(1);
  const prevLikeRef = useRef({ noteId, liked });

  useEffect(() => {
    const prev = prevLikeRef.current;
    prevLikeRef.current = { noteId, liked };
    if (prev.noteId !== noteId || prev.liked === liked) return;

    if (liked) {
      heartScale.set(
        withSequence(
          withTiming(1.3, {
            duration: 110,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withSpring(1, {
            damping: 12,
            stiffness: 260,
            mass: 0.7,
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    } else {
      heartScale.set(
        withSequence(
          withTiming(0.84, {
            duration: 90,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
          withTiming(1, {
            duration: 120,
            easing: Easing.out(Easing.cubic),
            reduceMotion: ReduceMotion.System,
          }),
        ),
      );
    }
  }, [heartScale, liked, noteId]);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.get() }],
  }));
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
        <Drawer isOpen={open} onClose={() => setOpen(false)}>
          <DrawerContent>
            <DrawerHeader className="border-b-0 pb-0 justify-end">
              <DrawerCloseButton />
            </DrawerHeader>
            <DrawerBody>
              <DrawerItem
                icon={Eye}
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  router.push({
                    pathname: "/home/view-note",
                    params: { noteId },
                  });
                }}
              >
                Visualizar nota
              </DrawerItem>
              <DrawerItem
                icon={ReplyIcon}
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  router.push(`/home/reply-note/${noteId}`);
                }}
              >
                Continuar
              </DrawerItem>
              <DrawerItem
                icon={
                  <Animated.View style={heartStyle}>
                    <HeartIcon
                      fill={liked ? colors.destructive : "none"}
                      strokeWidth={liked ? 0 : 2}
                      size={17}
                      color={
                        liked ? colors.destructive : colors.secondaryForeground
                      }
                    />
                  </Animated.View>
                }
                onPress={() => {
                  if (preview) {
                    onPreviewUpdate({ liked: !liked });
                    return;
                  }
                  update.mutate({ noteId, data: { liked: !liked } });
                }}
              >
                {liked ? "Remover dos guardados" : "Guardar"}
              </DrawerItem>
              <DrawerItem
                icon={PinIcon}
                onPress={() => {
                  if (preview) {
                    onPreviewUpdate({ fixed: !fixed });
                    return;
                  }
                  update.mutate({ noteId, data: { fixed: !fixed } });
                }}
              >
                {fixed ? "Desfixar" : "Fixar"}
              </DrawerItem>
              <DrawerItem icon={PencilIcon} onPress={navigate}>
                Editar
              </DrawerItem>
              <DrawerItem
                icon={TrashIcon}
                variant="destructive"
                onPress={() => {
                  setOpen(false);
                  if (preview) return;
                  remove.mutate([noteId]);
                }}
              >
                Excluir
              </DrawerItem>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      )}
    </>
  );
}
