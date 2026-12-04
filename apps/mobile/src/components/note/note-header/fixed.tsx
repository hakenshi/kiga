import { HStack } from "@/components/ui/hstack";
import { Pin } from "lucide-react-native";
import { Text } from "@/components/ui/text";

export default function Fixed() {
  return (
    <HStack className="justify-end" space="xs">
      <Pin size={14} color={"#99a1af"} />
      <Text variant="caption" weight="semibold">
        Fixado
      </Text>
    </HStack>
  )
}
