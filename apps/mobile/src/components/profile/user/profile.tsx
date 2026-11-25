import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Text } from "@/components/ui/text";
import { View } from "react-native";
import { useAuthStore } from "@/stores/auth-store";
import { Avatar, AvatarFallbackText } from "@/components/ui/avatar";
import { HStack } from "@/components/ui/hstack";

export default function ProfileUser() {
  const user = useAuthStore(u => u.user)
  return (
    <HStack space="md">
      <Avatar className="bg-black">
        <AvatarFallbackText className="text-white">
          {user?.firstName}
        </AvatarFallbackText>
      </Avatar>
      <View>
        <Text className="font-semibold text-lg">
          {user?.firstName} {user?.secondName}
        </Text>
        <Text className="text-sm text-zinc-500">
          @{user?.username} - Desde {user ? format(user.createdAt, "MMM yyyy", { locale: ptBR }) : ""}
        </Text>
      </View>
    </HStack>
  )
}
