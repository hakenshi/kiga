import { useThemeColors } from "@/components/theme/theme-provider";
import { selectAvatarUrl, useAuthStore } from "@/stores/auth-store";
import { Avatar, AvatarImage, AvatarFallbackText } from "../ui/avatar";
import { HStack } from "../ui/hstack";
import { VStack } from "../ui/vstack";
import { TextInput } from "react-native";
import Media from "./media";

interface Props {
  content: string;
  placeholder?: string;
  onChange: (content: string) => void;
  images: string[];
  onRemoveImage: (uri: string) => void;
  onReplaceImage: (uri: string, replacement: string) => void;
  onReorderImages?: (from: number, to: number) => void;
}

export default function ComposerTextArea({
  content,
  placeholder = "No que você está pensando?",
  onChange,
  images,
  onRemoveImage,
  onReplaceImage,
  onReorderImages,
}: Props) {
  const firstName = useAuthStore((s) => s.user?.firstName);
  const avatarUrl = useAuthStore(selectAvatarUrl);
  const colors = useThemeColors();

  return (
    <HStack className="p-5 gap-3 items-start flex-1">
      <Avatar>
        <AvatarFallbackText>{firstName}</AvatarFallbackText>
        <AvatarImage source={{ uri: avatarUrl }} />
      </Avatar>
      <VStack className="flex-1" space="md">
        <TextInput
          placeholder={placeholder}
          placeholderTextColor={colors.mutedForeground}
          autoFocus={false}
          multiline={true}
          scrollEnabled={true}
          className=""
          onChangeText={onChange}
          value={content}
          style={{
            flex: 1,
            textAlignVertical: "top",
            color: colors.foreground,
            fontSize: 16,
            lineHeight: 22,
            paddingTop: 13,
            paddingBottom: 0,
          }}
        />
        <Media
          images={images}
          onRemove={onRemoveImage}
          onReplace={onReplaceImage}
          onReorder={onReorderImages}
        />
      </VStack>
    </HStack>
  );
}
