import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import {
  AtSign,
  Calendar,
  Camera,
  Check,
  ImagePlus,
  User,
  X,
} from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ImageCropperModal from "@/components/composer/drawers/image-cropper-modal";
import ProfileBackground from "@/components/profile/background";
import { Avatar, AvatarFallbackText, AvatarImage } from "@/components/ui/avatar";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { HStack } from "@/components/ui/hstack";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import { bannerColorEnum } from "@/lib/db/schema";
import { userUpdateSchema } from "@/lib/db/zod/schemas/auth.schema";
import { formatDateMask } from "@/lib/utils";
import { authMutations } from "@/queries/auth/mutations";
import {
  selectAvatarUrl,
  selectBannerColor,
  selectBannerUrl,
  useAuthStore,
} from "@/stores/auth-store";

const PROFILE_GENDER_OPTIONS = [
  { label: "Masculino", value: "male" },
  { label: "Feminino", value: "female" },
  { label: "Neutro", value: "non_binary" },
  { label: "Outro", value: "other" },
] as const;

const PROFILE_PRONOUN_OPTIONS = [
  { label: "Ele/dele", value: "he_him" },
  { label: "Ela/dela", value: "she_her" },
  { label: "Elu/delu", value: "they_them" },
  { label: "Outro", value: "other" },
] as const;

export default function EditProfilePage() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();

  const user = useAuthStore((u) => u.user);
  const initialAvatarUrl = useAuthStore(selectAvatarUrl);
  const initialBannerUrl = useAuthStore(selectBannerUrl);
  const initialBannerColor = useAuthStore(selectBannerColor);

  const [cropping, setCropping] = useState<{
    target: "avatar" | "banner";
    uri: string;
  } | null>(null);

  const updateProfile = useMutation(authMutations.updateProfile());

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileUpdateSchema["input"]>({
    resolver: zodResolver(userUpdateSchema, {}, { raw: true }),
    defaultValues: {
      firstName: user?.firstName ?? "",
      secondName: user?.secondName ?? "",
      username: user?.username ?? "",
      birthDate: user ? format(user.birthDate, "dd/MM/yyyy") : "",
      gender: user?.gender ?? "other",
      pronoun: user?.pronoun ?? "other",
      bannerColor: initialBannerColor,
      avatarUrl: initialAvatarUrl,
      bannerUrl: initialBannerUrl,
    },
  });

  const firstNamePreview = useWatch({ control, name: "firstName" });
  const avatarPreview = useWatch({ control, name: "avatarUrl" });
  const bannerPreview = useWatch({ control, name: "bannerUrl" });
  const bannerColorPreview = useWatch({ control, name: "bannerColor" });

  const pickImage = async (target: "avatar" | "banner") => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 1,
    });

    if (!result.canceled && result.assets[0]) {
      setCropping({ target, uri: result.assets[0].uri });
    }
  };

  const onSubmit = (formData: ProfileUpdateSchema["input"]) => {
    updateProfile.mutate(formData, {
      onSuccess: () => {
        router.push("/profile")
      },
    });
  };

  return (
    <VStack className="flex-1 bg-white" style={{ paddingTop: top }}>
      {/* Modal Top Nav Bar */}
      <HStack className="bg-white border-b border-zinc-200 px-4 py-2.5 items-center justify-between">
        <View className="w-18 items-start">
          <Pressable
            testID="edit-profile-close-button"
            onPress={() => router.push("/profile")}
            hitSlop={8}
            className="size-8 rounded-full bg-zinc-100 items-center justify-center active:opacity-75"
          >
            <X size={17} color="#18181B" />
          </Pressable>
        </View>

        <Text weight="bold" size="base" zinc="950">
          Editar perfil
        </Text>

        <Pressable
          testID="edit-profile-save-button"
          onPress={handleSubmit(onSubmit)}
          disabled={updateProfile.isPending}
          className="min-w-19 py-2 px-4 rounded-full bg-zinc-900 items-center justify-center active:opacity-85 disabled:opacity-50"
        >
          {updateProfile.isPending ? (
            <ActivityIndicator size="small" color="#FAFAFA" />
          ) : (
            <Text weight="bold" size="xs" className="text-[13px] text-zinc-50">
              Salvar
            </Text>
          )}
        </Pressable>
      </HStack>

      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          className="flex-1 bg-white"
          contentContainerStyle={{ paddingBottom: bottom + 24 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Editable Cover & Avatar Hero */}
          <View className="w-full border-b border-zinc-100">
            <ProfileBackground
              uri={bannerPreview}
              color={bannerColorPreview ?? initialBannerColor}
              className="h-29"
            >
              <Pressable
                testID="edit-profile-banner-button"
                onPress={() => pickImage("banner")}
                style={[
                  StyleSheet.absoluteFill,
                  { backgroundColor: "rgba(0, 0, 0, 0.45)" },
                ]}
                className="items-center justify-center active:opacity-85"
              >
                <View
                  style={{
                    backgroundColor: "rgba(9, 9, 11, 0.72)",
                    borderColor: "rgba(255, 255, 255, 0.38)",
                    borderWidth: 1,
                  }}
                  className="flee-row items-center gap-1.5 px-3.5 py-2 rounded-full"
                >
                  <ImagePlus size={14} color="#FAFAFA" />
                  <Text weight="semibold" size="xs" className="text-zinc-50">
                    Trocar capa
                  </Text>
                </View>
              </Pressable>
            </ProfileBackground>

            <HStack className="relative w-full min-h-[54px] px-4 py-2.5 items-center justify-end">
              <Pressable
                testID="edit-profile-avatar-button"
                onPress={() => pickImage("avatar")}
                className="absolute left-4 -top-[42px] z-10 active:opacity-90"
              >
                <Avatar className="w-[84px] h-[84px] bg-zinc-900 border-4 border-white overflow-hidden">
                  <AvatarFallbackText className="text-white text-2xl">
                    {firstNamePreview || user?.firstName}
                  </AvatarFallbackText>
                  <AvatarImage source={{ uri: avatarPreview }} />
                  <View
                    pointerEvents="none"
                    style={[
                      StyleSheet.absoluteFill,
                      {
                        backgroundColor: "rgba(0, 0, 0, 0.46)",
                        borderRadius: 999,
                      },
                    ]}
                    className="items-center justify-center"
                  >
                    <View
                      style={{
                        backgroundColor: "rgba(9, 9, 11, 0.62)",
                        borderColor: "rgba(255, 255, 255, 0.45)",
                        borderWidth: 1,
                      }}
                      className="w-[36px] h-[36px] rounded-full items-center justify-center"
                    >
                      <Camera size={17} color="#FAFAFA" />
                    </View>
                  </View>
                </Avatar>
              </Pressable>

              <HStack className="items-center gap-2">
                <Text weight="medium" size="xs" zinc="500">
                  Capa:
                </Text>
                <HStack className="items-center gap-[7px]">
                  {bannerColorEnum.map((tone) => {
                    const isSelected =
                      (bannerColorPreview ?? initialBannerColor) === tone &&
                      !bannerPreview;

                    return (
                      <Pressable
                        key={tone}
                        testID={`banner-tone-${tone}`}
                        onPress={() => {
                          setValue("bannerColor", tone, { shouldDirty: true });
                          setValue("bannerUrl", "", { shouldDirty: true });
                        }}
                        hitSlop={4}
                        style={{ backgroundColor: tone }}
                        className={`w-[22px] h-[22px] rounded-full items-center justify-center ${isSelected
                          ? "border-2 border-zinc-950"
                          : "border border-zinc-200"
                          }`}
                      >
                        {isSelected && <Check size={12} color="#FFFFFF" />}
                      </Pressable>
                    );
                  })}
                </HStack>
              </HStack>
            </HStack>
          </View>

          {/* Form Fields Container */}
          <VStack space="md" className="px-5 py-3.5">
            <HStack className="w-full gap-2.5">
              <Controller
                name="firstName"
                control={control}
                render={({ field }) => (
                  <FormControl
                    isInvalid={Boolean(errors.firstName)}
                    className="flex-1"
                  >
                    <FormControlLabel>
                      <FormControlLabelText>Primeiro nome</FormControlLabelText>
                    </FormControlLabel>
                    <Input className="w-full">
                      <InputSlot>
                        <InputIcon as={User} />
                      </InputSlot>
                      <InputField
                        testID="edit-profile-firstname-input"
                        onChangeText={field.onChange}
                        value={field.value ?? ""}
                        onBlur={field.onBlur}
                        placeholder="Insira seu primeiro nome"
                      />
                    </Input>
                    <FormControlError>
                      <FormControlErrorText>
                        {errors.firstName?.message}
                      </FormControlErrorText>
                    </FormControlError>
                  </FormControl>
                )}
              />

              <Controller
                name="secondName"
                control={control}
                render={({ field }) => (
                  <FormControl
                    isInvalid={Boolean(errors.secondName)}
                    className="flex-1"
                  >
                    <FormControlLabel>
                      <FormControlLabelText>Sobrenome</FormControlLabelText>
                    </FormControlLabel>
                    <Input className="w-full">
                      <InputSlot>
                        <InputIcon as={User} />
                      </InputSlot>
                      <InputField
                        testID="edit-profile-secondname-input"
                        onChangeText={field.onChange}
                        value={field.value ?? ""}
                        onBlur={field.onBlur}
                        placeholder="Insira seu sobrenome"
                      />
                    </Input>
                    <FormControlError>
                      <FormControlErrorText>
                        {errors.secondName?.message}
                      </FormControlErrorText>
                    </FormControlError>
                  </FormControl>
                )}
              />
            </HStack>

            <Controller
              name="username"
              control={control}
              render={({ field }) => (
                <FormControl isInvalid={Boolean(errors.username)}>
                  <FormControlLabel>
                    <FormControlLabelText>Nome de usuário</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={AtSign} />
                    </InputSlot>
                    <InputField
                      testID="edit-profile-username-input"
                      autoCapitalize="none"
                      onChangeText={field.onChange}
                      value={field.value ?? ""}
                      onBlur={field.onBlur}
                      placeholder="Insira seu nome de usuário"
                    />
                    <InputSlot>
                      <Text weight="medium" size="xs" zinc="400">
                        Local
                      </Text>
                    </InputSlot>
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.username?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />

            <Controller
              name="birthDate"
              control={control}
              render={({ field }) => (
                <FormControl isInvalid={Boolean(errors.birthDate)}>
                  <FormControlLabel>
                    <FormControlLabelText>Data de nascimento</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={Calendar} />
                    </InputSlot>
                    <InputField
                      testID="edit-profile-birthdate-input"
                      keyboardType="numeric"
                      maxLength={10}
                      onChangeText={(text) => field.onChange(formatDateMask(text))}
                      value={
                        field.value instanceof Date
                          ? format(field.value, "dd/MM/yyyy")
                          : field.value ?? ""
                      }
                      onBlur={field.onBlur}
                      placeholder="DD/MM/AAAA"
                    />
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.birthDate?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />

            <Controller
              name="gender"
              control={control}
              render={({ field }) => (
                <FormControl isInvalid={Boolean(errors.gender)}>
                  <FormControlLabel>
                    <FormControlLabelText>Gênero</FormControlLabelText>
                  </FormControlLabel>
                  <View className="flex-row flex-wrap gap-2 pt-0.5">
                    {PROFILE_GENDER_OPTIONS.map((option) => {
                      const isSelected = field.value === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          testID={`edit-gender-${option.value}`}
                          onPress={() => field.onChange(option.value)}
                          className={`px-3.5 py-2 rounded-full border items-center justify-center ${isSelected
                            ? "bg-zinc-900 border-zinc-900"
                            : "bg-zinc-100 border-zinc-200"
                            }`}
                        >
                          <Text
                            weight={isSelected ? "semibold" : "medium"}
                            size="xs"
                            className={
                              isSelected
                                ? "text-[12.5px] text-zinc-50"
                                : "text-[12.5px] text-zinc-600"
                            }
                          >
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.gender?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />

            <Controller
              name="pronoun"
              control={control}
              render={({ field }) => (
                <FormControl isInvalid={Boolean(errors.pronoun)}>
                  <FormControlLabel>
                    <FormControlLabelText>Pronome</FormControlLabelText>
                  </FormControlLabel>
                  <View className="flex-row flex-wrap gap-2 pt-0.5">
                    {PROFILE_PRONOUN_OPTIONS.map((option) => {
                      const isSelected = field.value === option.value;
                      return (
                        <Pressable
                          key={option.value}
                          testID={`edit-pronoun-${option.value}`}
                          onPress={() => field.onChange(option.value)}
                          className={`px-3.5 py-2 rounded-full border items-center justify-center ${isSelected
                            ? "bg-zinc-900 border-zinc-900"
                            : "bg-zinc-100 border-zinc-200"
                            }`}
                        >
                          <Text
                            weight={isSelected ? "semibold" : "medium"}
                            size="xs"
                            className={
                              isSelected
                                ? "text-[12.5px] text-zinc-50"
                                : "text-[12.5px] text-zinc-600"
                            }
                          >
                            {option.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.pronoun?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          </VStack>
        </ScrollView>
      </KeyboardAvoidingView>

      <ImageCropperModal
        visible={cropping !== null}
        uri={cropping?.uri ?? null}
        aspectRatio={
          cropping?.target === "avatar"
            ? 1
            : cropping?.target === "banner"
              ? 3
              : undefined
        }
        onClose={() => setCropping(null)}
        onComplete={(newUri) => {
          if (cropping?.target === "avatar") {
            setValue("avatarUrl", newUri, { shouldDirty: true });
          } else if (cropping?.target === "banner") {
            setValue("bannerUrl", newUri, { shouldDirty: true });
          }
          setCropping(null);
        }}
      />
    </VStack>
  );
}
