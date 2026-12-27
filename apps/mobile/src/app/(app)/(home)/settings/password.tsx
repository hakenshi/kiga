import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { useThemeColors } from "@/components/theme/theme-provider";
import { Button, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { firstErrorResolver } from "@/lib/validate";
import { authMutations } from "@/queries/auth/mutations";
import { changePasswordSchema } from "@kiga/validation/mobile/schemas/auth.schema";
import { useMutation } from "@tanstack/react-query";
import { Link, useRouter } from "expo-router";
import { ArrowLeftIcon, Eye, EyeOff, Lock } from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Pressable, ScrollView } from "react-native";

const PASSWORD_FIELDS = [
  { name: "currentPassword", label: "Senha atual" },
  { name: "password", label: "Nova senha" },
  { name: "confirmPassword", label: "Confirmar nova senha" },
] as const;

export default function PasswordPage() {
  const router = useRouter();
  const colors = useThemeColors();
  const [showPassword, setShowPassword] = useState(false);
  const changePassword = useMutation(authMutations.changePassword());
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ChangePasswordSchema>({
    resolver: firstErrorResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", password: "", confirmPassword: "" },
  });

  const submit = (data: ChangePasswordSchema) => {
    changePassword.mutate(data, { onSuccess: () => router.back() });
  };

  return (
    <SettingsShell>
      <SettingsHeader>
        <Link asChild href="/(app)/(home)/settings">
          <Pressable accessibilityLabel="Voltar às configurações" hitSlop={10}>
            <ArrowLeftIcon size={16} color={colors.mutedForeground} />
          </Pressable>
        </Link>
        <Text weight="bold" size="lg">
          Alterar senha
        </Text>
      </SettingsHeader>
      <ScrollView keyboardShouldPersistTaps="handled">
        <SettingsContent className="border-b border-border/90">
          {PASSWORD_FIELDS.map(({ name, label }) => (
            <Controller
              key={name}
              name={name}
              control={control}
              render={({ field }) => (
                <FormControl isInvalid={Boolean(errors[name])}>
                  <FormControlLabel>
                    <FormControlLabelText>{label}</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={Lock} />
                    </InputSlot>
                    <InputField
                      testID={`change-password-${name}-input`}
                      type={showPassword ? "text" : "password"}
                      secureTextEntry={!showPassword}
                      onChangeText={field.onChange}
                      value={field.value}
                      onBlur={field.onBlur}
                      placeholder="•••••••"
                    />
                    <InputSlot onPress={() => setShowPassword(!showPassword)}>
                      <InputIcon as={showPassword ? EyeOff : Eye} />
                    </InputSlot>
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors[name]?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          ))}
          <Button
            testID="change-password-submit-button"
            disabled={changePassword.isPending}
            onPress={handleSubmit(submit)}
          >
            <ButtonText>Alterar senha</ButtonText>
          </Button>
        </SettingsContent>
      </ScrollView>
    </SettingsShell>
  );
}
