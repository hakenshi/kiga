import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link, usePathname } from "expo-router";
import { View } from "react-native";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { selectAvatarUrl, useAuthStore } from "@/stores/auth-store";
import ProfileActionButton from "./action";

export default function ProfileUser() {
  const user = useAuthStore((u) => u.user);
  const avatarUrl = useAuthStore(selectAvatarUrl);
  const path = usePathname();
  const isEditing = path.includes("/profile/edit");

  return (
    <VStack space="sm" className="flex-1 px-2">
      <HStack className="relative w-full justify-end items-center min-h-[40px]">
        <Avatar className="absolute left-0 -top-14 z-10 w-[84px] h-[84px] bg-primary border-4 border-card">
          <AvatarFallbackText className="text-primary-foreground text-2xl">
            {user?.firstName}
          </AvatarFallbackText>
          <AvatarImage source={{ uri: avatarUrl }} />
        </Avatar>
        {!isEditing && (
          <Link asChild href="/profile/edit">
            <ProfileActionButton>
              Editar perfil
            </ProfileActionButton>
          </Link>
        )}
      </HStack>
      <View>
        <Text variant="primary" size="lg" weight="bold">
          {user?.firstName} {user?.secondName}
        </Text>
        <Text variant="muted" size="sm">
          @{user?.username} · Desde {user ? format(user.createdAt, "MMM yyyy", { locale: ptBR }) : ""}
        </Text>
      </View>
    </VStack>
  );
}
