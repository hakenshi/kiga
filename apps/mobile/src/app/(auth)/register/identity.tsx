import {
  AuthButtonBack,
  AuthButtonsContainer,
} from "@/components/auth/auth-pages-buttons";
import {
  AuthHeader,
  AuthSubtitle,
  AuthTitle,
} from "@/components/auth/auth-pages-header";
import AuthPagesShell from "@/components/auth/auth-pages-shell";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { VStack } from "@/components/ui/vstack";
import { registerIdentityStepSchema } from "@/lib/db/zod/schemas/auth.schema";
import { toggleGender, togglePronoun } from "@/lib/utils";
import { firstErrorResolver } from "@/lib/validate";
import { authMutations } from "@/queries/auth/mutations";
import { useRegisterStore } from "@/stores/register-store";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { Check } from "lucide-react-native";
import { Controller, useForm } from "react-hook-form";
import { View } from "react-native";

export const GENDER_OPTIONS = [
  { label: "Masculino", value: "male" },
  { label: "Feminino", value: "female" },
  { label: "Não-binário", value: "non_binary" },
  { label: "Outro", value: "other" },
  { label: "Prefiro não dizer", value: "prefer_not_to_say" },
] as const;

export const PRONOUN_OPTIONS = [
  { label: "Ele/Dele", value: "he_him" },
  { label: "Ela/Dela", value: "she_her" },
  { label: "Elu/Delu", value: "they_them" },
  { label: "Outro", value: "other" },
] as const;

export default function IdentityPage() {
  const router = useRouter();
  const registerAccount = useMutation(authMutations.register());

  const gender = useRegisterStore((s) => s.register.gender) ?? [];
  const pronoun = useRegisterStore((s) => s.register.pronoun) ?? [];
  const updateRegister = useRegisterStore((s) => s.updateRegister);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<
    RegisterIdentityStepSchema["input"],
    unknown,
    RegisterIdentityStepSchema["output"]
  >({
    resolver: firstErrorResolver(registerIdentityStepSchema),
    defaultValues: {
      gender,
      pronoun,
    },
  });

  const submit = (data: RegisterIdentityStepSchema["output"]) => {
    updateRegister(data);
    registerAccount.mutate(undefined, {
      onSuccess: () => router.replace("/home"),
    });
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <AuthPagesShell>
      <AuthHeader>
        <AuthTitle>Como você se identifica?</AuthTitle>
        <AuthSubtitle>
          Escolha seu gênero e pronome para personalizarmos sua experiência
        </AuthSubtitle>
      </AuthHeader>

      <VStack className="flex-1 pt-10" space="lg">
        <FormControl isRequired isInvalid={Boolean(errors.gender)}>
          <FormControlLabel>
            <FormControlLabelText>Gênero</FormControlLabelText>
          </FormControlLabel>
          <Controller
            name="gender"
            control={control}
            render={({ field: { value: selected, onChange } }) => (
              <View className="flex-row flex-wrap gap-2">
                {GENDER_OPTIONS.map((option) => {
                  const isSelected = selected.includes(option.value);
                  return (
                    <Button
                      key={option.value}
                      testID={`gender-${option.value}`}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isSelected }}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      rounding="xl"
                      onPress={() =>
                        onChange(toggleGender(selected, option.value))
                      }
                    >
                      <ButtonText>{option.label}</ButtonText>
                    </Button>
                  );
                })}
              </View>
            )}
          />
          <FormControlError>
            <FormControlErrorText>
              {errors.gender?.message}
            </FormControlErrorText>
          </FormControlError>
        </FormControl>

        <FormControl isRequired isInvalid={Boolean(errors.pronoun)}>
          <FormControlLabel>
            <FormControlLabelText>Pronome</FormControlLabelText>
          </FormControlLabel>
          <Controller
            name="pronoun"
            control={control}
            render={({ field: { value: selected, onChange } }) => (
              <View className="flex-row flex-wrap gap-2">
                {PRONOUN_OPTIONS.map((option) => {
                  const isSelected = selected.includes(option.value);
                  return (
                    <Button
                      key={option.value}
                      testID={`pronoun-${option.value}`}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isSelected }}
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      rounding="xl"
                      onPress={() =>
                        onChange(togglePronoun(selected, option.value))
                      }
                    >
                      <ButtonText>{option.label}</ButtonText>
                    </Button>
                  );
                })}
              </View>
            )}
          />
          <FormControlError>
            <FormControlErrorText>
              {errors.pronoun?.message}
            </FormControlErrorText>
          </FormControlError>
        </FormControl>
      </VStack>

      <AuthButtonsContainer>
        <AuthButtonBack onPress={handleBack} variant="half">
          Voltar
        </AuthButtonBack>
        <Button
          testID="register-identity-continue-button"
          className="w-1/2 flex-row items-center justify-center gap-2"
          disabled={isSubmitting || registerAccount.isPending}
          onPress={handleSubmit(submit)}
        >
          <ButtonText>Concluir Cadastro</ButtonText>
          <ButtonIcon as={Check} size="sm" />
        </Button>
      </AuthButtonsContainer>
    </AuthPagesShell>
  );
}
