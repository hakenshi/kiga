import { AuthButtonsContainer } from "@/components/auth/auth-pages-buttons"
import Logo from "@/components/common/logo"
import { Button, ButtonGroup, ButtonText } from "@/components/ui/button"
import { FormControl, FormControlLabel, FormControlLabelText, FormControlError, FormControlErrorText } from "@/components/ui/form-control"
import { Input, InputSlot, InputIcon, InputField } from "@/components/ui/input"
import { VStack } from "@/components/ui/vstack"
import { AtSign, EyeOff, Eye } from "lucide-react-native"
import { Controller, useForm } from "react-hook-form"
import { ScrollView, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Link, useRouter } from "expo-router"
import { firstErrorResolver } from "@/lib/validate"
import { loginSchema } from "@kiga/validation/mobile/schemas/auth.schema"

export default function ResetPassword() {
  const { bottom, top } = useSafeAreaInsets()

  const router = useRouter();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordSchema>({
    resolver: firstErrorResolver(loginSchema),
    defaultValues: {
      password: "",
      username: "",
    },
  });

  const submit = (data: ResetPasswordSchema) => {
    console.log("enviar um email pra resetar a senha do usuário")
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: top + 24,
        paddingBottom: Math.max(bottom, 16) + 16,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >

      <VStack space="lg" className="flex-1 items-center justify-center py-8">
        <View className="items-center justify-center py-4">
          <Logo size="lg" />
        </View>
        <Controller
          control={control}
          name="email"
          render={({ field }) => (
            <FormControl isRequired isInvalid={Boolean(errors.username)}>
              <FormControlLabel>
                <FormControlLabelText>
                  Email
                </FormControlLabelText>
              </FormControlLabel>
              <Input>
                <InputSlot>
                  <InputIcon as={AtSign} />
                </InputSlot>
                <InputField
                  testID="username-input"
                  autoCapitalize="none"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  placeholder="Insira seu nome de usuário"
                />
              </Input>
              <FormControlError>
                <FormControlErrorText>
                  {errors.username?.message}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
          )}
        />
      </VStack>

      <AuthButtonsContainer>
        <VStack space="md" className="w-full">
          <Button>
            <ButtonText>
              Enviar
            </ButtonText>
          </Button>
          <ButtonGroup className="justify-center items-center">
            <Link href="/login" dismissTo asChild>
              <Button variant="link" className="shadow-none">
                <ButtonText>Fazer Login</ButtonText>
              </Button>
            </Link>
            <Link href="/(auth)/register" asChild>
              <Button variant="link" className="shadow-none">
                <ButtonText>Criar uma conta</ButtonText>
              </Button>
            </Link>
          </ButtonGroup>
        </VStack>
      </AuthButtonsContainer>
    </ScrollView>
  )
}
