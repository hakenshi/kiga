import { HStack } from "@/components/ui/hstack";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { ChevronRightIcon } from "lucide-react-native";

interface Props {
  borderVisible: boolean
  title: string
  subtitle: string
}
export default function SettingsItem({ borderVisible, title, subtitle }: Props) {
  return (

    <HStack className={`w-full bg-white items-center ${borderVisible ? "border-t" : ""} border-zinc-200 p-2 justify-between`}>
      <VStack className="justify-center">
        <Text weight="semibold" size="base">
          {title}
        </Text>
        <Text size="xs" variant="subtitle">
          {subtitle}
        </Text>
      </VStack>
      <ChevronRightIcon color="gray" size={16} />
    </HStack>
  )
}
