import { ButtonIcon, ButtonText, Button } from "@/components/ui/button";
import { CameraIcon } from "lucide-react-native";
import { PropsWithChildren } from "react";
interface Props extends PropsWithChildren {
  onPress?: VoidFunction
}
export default function ProfileActionButton({ children, onPress }: Props) {
  return (
    <Button variant="secondary" size="md" rounding="full" onPress={onPress}>
      <ButtonIcon as={CameraIcon} />
      <ButtonText>
        {children}
      </ButtonText>
    </Button>
  )
}
