import { Text } from "../ui/text";
import { VStack } from "../ui/vstack";

interface Props {
  title: string
  hint: string
}

export default function EmptyTab({ title, hint }: Props) {
  return (
    <VStack className="items-center px-8 py-12" space="sm">
      <Text variant="heading" size="base">
        {title}
      </Text>
      <Text variant="muted" className="text-center">
        {hint}
      </Text>
    </VStack>
  );
}
