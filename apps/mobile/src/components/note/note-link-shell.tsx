import { Link, useRouter } from "expo-router";
import { PropsWithChildren, useRef } from "react";
import { Pressable, View } from "react-native";
import NoteContextProvider from "./note-context";
import { ReplyIcon } from "lucide-react-native";
import ReanimatedSwipeable, { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useNoteStore } from "@/stores/note-store";

interface Props extends PropsWithChildren {
  note: Note;
}

function ReplyAction({ progress }: { progress: SharedValue<number> }) {
  const animatedStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      progress.value,
      [0, 0.75, 1, 1.25],
      [0.4, 0.85, 1.1, 1.15],
      Extrapolation.CLAMP,
    );
    const opacity = interpolate(
      progress.value,
      [0, 0.35, 0.9],
      [0, 0.5, 1],
      Extrapolation.CLAMP,
    );
    const translateX = interpolate(
      progress.value,
      [0, 1],
      [12, 0],
      Extrapolation.CLAMP,
    );

    return {
      opacity,
      transform: [{ translateX }, { scale }],
    };
  });

  return (
    <View className="items-end justify-center px-4 w-1/4">
      <Animated.View style={animatedStyle}>
        <ReplyIcon />
      </Animated.View>
    </View>
  );
}

export default function NoteLinkShell({ children, note }: Props) {

  const swipeRef = useRef<SwipeableMethods>(null);

  const router = useRouter();

  const swipeOpen = (id: number) => {
    swipeRef.current?.close();
    router.push(`/home/reply-note/${id}`);
  };

  const updateIsDeleting = useNoteStore(n => n.updateIsDeleting)
  const isDeleting = useNoteStore(n => n.isDeleting)
  const updateNotesToDelte = useNoteStore(n => n.notesToDelete)

  return (
    <NoteContextProvider note={note}>
      <View
        className="bg-card border-b border-border/85">
        <ReanimatedSwipeable
          ref={swipeRef}
          friction={1}
          rightThreshold={40}
          overshootFriction={8}
          animationOptions={{
            mass: 0.8,
            damping: 20,
            stiffness: 300,
            overshootClamping: true,
          }}
          onSwipeableWillOpen={() => swipeOpen(note.id)}
          renderRightActions={(progress) => <ReplyAction progress={progress} />}
        >
          <Link
            href={{ pathname: "/home/view-note", params: { noteId: note.id } }}
            push
            asChild
          >
            <Pressable
              delayLongPress={300}
              onLongPress={() => {
                console.log("boop")
              }}
              className="px-4 py-4 bg-card gap-2.5 active:bg-secondary/60 ">
              {children}
            </Pressable>
          </Link>
        </ReanimatedSwipeable>
      </View>
    </NoteContextProvider>
  );
}
