import { ErrorBoundaryProps } from "expo-router";
import { Text, View } from "react-native";

export default function ErrorBoundry({ error }: ErrorBoundaryProps) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Erro ao abrir o Kiga: {error.message}</Text>
    </View>
  );
}
