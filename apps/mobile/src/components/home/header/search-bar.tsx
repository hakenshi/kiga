import Logo from "@/components/common/logo";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon } from "@/components/ui/input";
import { useFeedFilterStore } from "@/stores/feed-filter-store";
import { SearchIcon, SlidersHorizontalIcon } from "lucide-react-native";
import { useHomeHeader } from "./header-context";
import { cn } from "@gluestack-ui/utils";
export default function HomeSearchBar() {
  const { hidden, toggleFilters } = useHomeHeader();

  const query = useFeedFilterStore((f) => f.query);
  const updateQuery = useFeedFilterStore((f) => f.updateQuery);

  return (
    <HStack
      className={cn(
        hidden ? "border-b border-border p-3" : "px-3 pt-3",
        "items-center",
      )}
      space="md"
    >
      <Logo size="xs" />
      <Input className="flex-1">
        <InputIcon as={SearchIcon} />
        <InputField
          placeholder="Procure uma nota..."
          value={query}
          onChangeText={updateQuery}
        />
      </Input>
      <Button onPress={toggleFilters}>
        <ButtonText>Filtros</ButtonText>
        <ButtonIcon size="lg" as={SlidersHorizontalIcon} />
      </Button>
    </HStack>
  );
}
