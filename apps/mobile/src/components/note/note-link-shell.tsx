import { Link, useRouter } from "expo-router";
import { PropsWithChildren, useRef } from "react";
import { Pressable, View } from "react-native";
import NoteContextProvider from "./note-context";
import { Check, ReplyIcon } from "lucide-react-native";
import { useThemeColors } from "@/components/theme/theme-provider";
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

  const colors = useThemeColors();
  const isDeleting = useNoteStore((s) => s.isDeleting);
  const startDeleting = useNoteStore((s) => s.startDeleting);
  const toggleNoteToDelete = useNoteStore((s) => s.toggleNoteToDelete);
  const isSelected = useNoteStore((s) =>
    s.notesToDelete.some((n) => n.id === note.id),
  );

  return (
    <NoteContextProvider note={note}>
      <View className="bg-card border-b border-border/85">
        <ReanimatedSwipeable
          ref={swipeRef}
          enabled={!isDeleting}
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
            href={{
              pathname: "/home/view-note",
              params: { noteId: note.id },
            }}
            push
            asChild
            onPress={(e) => {
              if (isDeleting) {
                e.preventDefault();
                toggleNoteToDelete(note);
              }
            }}
          >
            <Pressable
              delayLongPress={300}
              onLongPress={() => startDeleting(note)}
              className={`relative px-4 py-4 ${
                isSelected
                  ? "bg-destructive/10 active:bg-destructive/15"
                  : "bg-card active:bg-secondary/60"
              }`}
            >
              {isSelected && (
                <View
                  pointerEvents="none"
                  className="absolute left-0 top-0 bottom-0 w-[3px] bg-destructive"
                />
              )}
              <View
                pointerEvents={isDeleting ? "none" : "auto"}
                className="gap-2.5"
              >
                {children}
              </View>
              {isDeleting && (
                <View
                  pointerEvents="none"
                  className={`absolute right-4 bottom-4 w-6 h-6 rounded-full items-center justify-center ${
                    isSelected
                      ? "bg-destructive"
                      : "border-[1.5px] border-muted-foreground/40 bg-card/80"
                  }`}
                >
                  {isSelected && (
                    <Check
                      size={14}
                      color={colors.primaryForeground}
                      strokeWidth={2.5}
                    />
                  )}
                </View>
              )}
            </Pressable>
          </Link>
        </ReanimatedSwipeable>
      </View>
    </NoteContextProvider>
  );
}
