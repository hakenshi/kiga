import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { selectAvatarUrl, useAuthStore } from "@/stores/auth-store";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNote } from "../note-context";

export default function Author() {
  const user = useAuthStore((e) => e.user);
  const avatarUrl = useAuthStore(selectAvatarUrl);
  const { note } = useNote();

  return (
    <HStack space="sm" className="items-center flex-1 pr-2">
      <Avatar className="bg-zinc-100 border border-gray-200">
        <AvatarFallbackText className="text-zinc-900 font-heading">
          {user?.firstName?.charAt(0) || "U"}
        </AvatarFallbackText>
        <AvatarImage source={{ uri: avatarUrl }} />
      </Avatar>
      <VStack className="flex-1 justify-center">
        <HStack className="items-center gap-1.5 flex-wrap">
          <Text
            variant="heading"
            size="base"
            numberOfLines={1}
          >
            {user?.firstName} {user?.secondName}
          </Text>
          <Text variant="muted" size="sm" className="capitalize text-center">
            {format(note.date, "MMM dd", { locale: ptBR })}
          </Text>
        </HStack>
        <HStack className="items-center" space="xs">
          <Text variant="muted" size="sm">
            @{user?.username}
          </Text>
        </HStack>
      </VStack>
    </HStack>
  );
}
