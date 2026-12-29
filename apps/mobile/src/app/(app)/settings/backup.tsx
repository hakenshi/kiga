import SettingsShell from "@/components/settings";
import SettingsContent from "@/components/settings/content";
import SettingsHeader from "@/components/settings/header";
import { Button, ButtonIcon, ButtonText } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerItem,
} from "@/components/ui/drawer";
import {
  FormControl,
  FormControlError,
  FormControlErrorText,
  FormControlLabel,
  FormControlLabelText,
} from "@/components/ui/form-control";
import { DownloadIcon } from "@/components/ui/icon";
import { Input, InputField, InputIcon, InputSlot } from "@/components/ui/input";
import { Text } from "@/components/ui/text";
import { VStack } from "@/components/ui/vstack";
import {
  createBackupSchema,
  restoreCloudBackupSchema,
  restoreLocalBackupSchema,
} from "@/lib/db/zod/schemas/backup.schema";
import {
  useCloudBackups,
  useCreateBackup,
  useCreateCloudBackup,
  useRestoreCloudBackup,
  useRestoreLocalBackup,
} from "@/queries/backup/hooks";
import { zodResolver } from "@hookform/resolvers/zod";
import { File } from "expo-file-system";
import {
  Cloud,
  FileIcon,
  FolderIcon,
  HardDrive,
  LockIcon,
} from "lucide-react-native";
import { Fragment, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

type BackupTarget = "local" | "cloud";

interface ExportDrawerProps {
  target: BackupTarget | null;
  onClose: () => void;
}

function ExportBackupDrawer({ target, onClose }: ExportDrawerProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateBackupSchema>({
    resolver: zodResolver(createBackupSchema),
    defaultValues: {
      password: "",
    },
  });

  const createBackup = useCreateBackup();
  const createCloudBackup = useCreateCloudBackup();

  const activeMutation = target === "cloud" ? createCloudBackup : createBackup;

  const submit = (data: CreateBackupSchema) => {
    activeMutation.mutate(data, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  return (
    <Drawer isOpen={target !== null} onClose={onClose}>
      <DrawerContent>
        <DrawerHeader>
          <Text variant="heading" size="sm">
            {target === "cloud" ? "Backup na nuvem" : "Exportar Dados"}
          </Text>
          <DrawerCloseButton />
        </DrawerHeader>
        <DrawerBody>
          <DrawerItem>
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <FormControl isRequired isInvalid={Boolean(errors.password)}>
                  <FormControlLabel>
                    <FormControlLabelText>Senha do backup</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={LockIcon} />
                    </InputSlot>
                    <InputField
                      testID="backup-password-input"
                      autoCapitalize="none"
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Insira uma senha segura para restaurar o backup"
                      type="password"
                    />
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.password?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          </DrawerItem>
          <DrawerItem>
            <Button
              disabled={activeMutation.isPending}
              onPress={handleSubmit(submit)}
            >
              <ButtonIcon as={target === "cloud" ? Cloud : FileIcon} />
              <ButtonText>
                {target === "cloud" ? "Enviar para a nuvem" : "Salvar backup"}
              </ButtonText>
            </Button>
          </DrawerItem>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function RestoreLocalDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [selectedFileName, setSelectedFileName] = useState("");
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<RestoreLocalBackupSchema>({
    resolver: zodResolver(restoreLocalBackupSchema),
    defaultValues: {
      password: "",
      fileUri: "",
    },
  });

  const restoreLocal = useRestoreLocalBackup();

  const pickBackupFile = async () => {
    const picked = await File.pickFileAsync({
      multipleFiles: false,
      mimeTypes: ["application/octet-stream", "application/x-sqlite3", "*/*"],
    });

    if (picked.canceled) return;
    setValue("fileUri", picked.result.uri, { shouldValidate: true });
    setSelectedFileName(picked.result.name || "Arquivo selecionado");
  };

  const submit = (data: RestoreLocalBackupSchema) => {
    restoreLocal.mutate(data, {
      onSuccess: () => {
        reset();
        setSelectedFileName("");
        onClose();
      },
    });
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose}>
      <DrawerContent>
        <DrawerHeader>
          <Text variant="heading" size="sm">
            Restaurar do celular
          </Text>
          <DrawerCloseButton />
        </DrawerHeader>
        <DrawerBody>
          <DrawerItem>
            <FormControl isRequired isInvalid={Boolean(errors.fileUri)}>
              <FormControlLabel>
                <FormControlLabelText>Arquivo de backup</FormControlLabelText>
              </FormControlLabel>
              <Button variant="secondary" onPress={pickBackupFile}>
                <ButtonIcon as={FolderIcon} />
                <ButtonText>
                  {selectedFileName || "Selecionar arquivo .db"}
                </ButtonText>
              </Button>
              <FormControlError>
                <FormControlErrorText>
                  {errors.fileUri?.message}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
          </DrawerItem>
          <DrawerItem>
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <FormControl isRequired isInvalid={Boolean(errors.password)}>
                  <FormControlLabel>
                    <FormControlLabelText>Senha do backup</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={LockIcon} />
                    </InputSlot>
                    <InputField
                      testID="restore-local-password-input"
                      autoCapitalize="none"
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Insira a senha definida no backup"
                      type="password"
                    />
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.password?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          </DrawerItem>
          <DrawerItem>
            <Button
              disabled={restoreLocal.isPending}
              onPress={handleSubmit(submit)}
            >
              <ButtonIcon as={HardDrive} />
              <ButtonText>Restaurar backup</ButtonText>
            </Button>
          </DrawerItem>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function RestoreCloudDrawer({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const { data: backups = [], isLoading } = useCloudBackups(isOpen);
  const restoreCloud = useRestoreCloudBackup();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<RestoreCloudBackupSchema>({
    resolver: zodResolver(restoreCloudBackupSchema),
    defaultValues: {
      password: "",
      backupId: "",
    },
  });

  const selectedBackupId = watch("backupId");

  useEffect(() => {
    if (!selectedBackupId && backups.length > 0) {
      setValue("backupId", backups[0].id);
    }
  }, [backups, selectedBackupId, setValue]);

  const submit = (data: RestoreCloudBackupSchema) => {
    restoreCloud.mutate(data, {
      onSuccess: () => {
        reset();
        onClose();
      },
    });
  };

  return (
    <Drawer isOpen={isOpen} onClose={onClose}>
      <DrawerContent>
        <DrawerHeader>
          <Text variant="heading" size="sm">
            Restaurar da nuvem
          </Text>
          <DrawerCloseButton />
        </DrawerHeader>
        <DrawerBody>
          <DrawerItem>
            <FormControl isRequired isInvalid={Boolean(errors.backupId)}>
              <FormControlLabel>
                <FormControlLabelText>Backups disponíveis</FormControlLabelText>
              </FormControlLabel>
              {isLoading ? (
                <Text size="xs" variant="subtitle">
                  Carregando backups...
                </Text>
              ) : backups.length === 0 ? (
                <Text size="xs" variant="subtitle">
                  Nenhum backup encontrado na nuvem.
                </Text>
              ) : (
                <VStack space="xs">
                  {backups.map((item) => {
                    const selected = selectedBackupId === item.id;
                    const label = new Date(item.createdAt).toLocaleString(
                      "pt-BR",
                    );
                    return (
                      <Button
                        key={item.id}
                        variant={selected ? "default" : "secondary"}
                        onPress={() =>
                          setValue("backupId", item.id, {
                            shouldValidate: true,
                          })
                        }
                      >
                        <ButtonIcon as={Cloud} />
                        <ButtonText>
                          {label} ({item.imagesCount} mídias)
                        </ButtonText>
                      </Button>
                    );
                  })}
                </VStack>
              )}
              <FormControlError>
                <FormControlErrorText>
                  {errors.backupId?.message}
                </FormControlErrorText>
              </FormControlError>
            </FormControl>
          </DrawerItem>
          <DrawerItem>
            <Controller
              control={control}
              name="password"
              render={({ field }) => (
                <FormControl isRequired isInvalid={Boolean(errors.password)}>
                  <FormControlLabel>
                    <FormControlLabelText>Senha do backup</FormControlLabelText>
                  </FormControlLabel>
                  <Input>
                    <InputSlot>
                      <InputIcon as={LockIcon} />
                    </InputSlot>
                    <InputField
                      testID="restore-cloud-password-input"
                      autoCapitalize="none"
                      value={field.value}
                      onChangeText={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Insira a senha definida no backup"
                      type="password"
                    />
                  </Input>
                  <FormControlError>
                    <FormControlErrorText>
                      {errors.password?.message}
                    </FormControlErrorText>
                  </FormControlError>
                </FormControl>
              )}
            />
          </DrawerItem>
          <DrawerItem>
            <Button
              disabled={restoreCloud.isPending || backups.length === 0}
              onPress={handleSubmit(submit)}
            >
              <ButtonIcon as={Cloud} />
              <ButtonText>Restaurar da nuvem</ButtonText>
            </Button>
          </DrawerItem>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}

function BackupDrawer() {
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [exportTarget, setExportTarget] = useState<BackupTarget | null>(null);

  return (
    <Fragment>
      <Button
        className="justify-start w-40"
        onPress={() => setIsBackupOpen(true)}
      >
        <ButtonIcon as={DownloadIcon} />
        <ButtonText>Criar Backup</ButtonText>
      </Button>
      <Drawer isOpen={isBackupOpen} onClose={() => setIsBackupOpen(false)}>
        <DrawerContent>
          <DrawerHeader>
            <Text variant="heading" size="sm">
              Opções de backup
            </Text>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <DrawerItem
              icon={HardDrive}
              onPress={() => {
                setIsBackupOpen(false);
                setExportTarget("local");
              }}
            >
              Fazer backup para o celular
            </DrawerItem>
            <DrawerItem
              icon={Cloud}
              onPress={() => {
                setIsBackupOpen(false);
                setExportTarget("cloud");
              }}
            >
              Fazer backup para a nuvem
            </DrawerItem>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      <ExportBackupDrawer
        target={exportTarget}
        onClose={() => setExportTarget(null)}
      />
    </Fragment>
  );
}

function RestoreDrawer() {
  const [isRestoreMenuOpen, setIsRestoreMenuOpen] = useState(false);
  const [restoreTarget, setRestoreTarget] = useState<BackupTarget | null>(null);

  return (
    <Fragment>
      <Button
        variant="secondary"
        className="justify-start w-48 items-center"
        onPress={() => setIsRestoreMenuOpen(true)}
      >
        <ButtonIcon as={FolderIcon} />
        <ButtonText>Restaurar Backup</ButtonText>
      </Button>
      <Drawer
        isOpen={isRestoreMenuOpen}
        onClose={() => setIsRestoreMenuOpen(false)}
      >
        <DrawerContent>
          <DrawerHeader>
            <Text variant="heading" size="sm">
              Opções de restauração
            </Text>
            <DrawerCloseButton />
          </DrawerHeader>
          <DrawerBody>
            <DrawerItem
              icon={HardDrive}
              onPress={() => {
                setIsRestoreMenuOpen(false);
                setRestoreTarget("local");
              }}
            >
              Restaurar do celular
            </DrawerItem>
            <DrawerItem
              icon={Cloud}
              onPress={() => {
                setIsRestoreMenuOpen(false);
                setRestoreTarget("cloud");
              }}
            >
              Restaurar da nuvem
            </DrawerItem>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
      <RestoreLocalDrawer
        isOpen={restoreTarget === "local"}
        onClose={() => setRestoreTarget(null)}
      />
      <RestoreCloudDrawer
        isOpen={restoreTarget === "cloud"}
        onClose={() => setRestoreTarget(null)}
      />
    </Fragment>
  );
}

export default function BackupPage() {
  return (
    <SettingsShell>
      <SettingsHeader>
        <Text weight="bold" size="lg">
          Backup
        </Text>
      </SettingsHeader>
      <SettingsContent className={"border-b border-border"}>
        <VStack className={`w-full bg-card p-2 justify-between`} space="md">
          <Text weight="semibold" size="base">
            Fazer Backup
          </Text>
          <Text size="xs" variant="subtitle">
            Salve seus registros e mídias em um arquivo ou em nossa nuvem
          </Text>
          <BackupDrawer />
        </VStack>
        <VStack
          className={`w-full bg-card border-t border-border p-2 justify-between`}
          space="md"
        >
          <Text weight="semibold" size="base">
            Restaurar Backup
          </Text>
          <Text size="xs" variant="subtitle">
            Restaure seus registros e mídias em um arquivo ou em nossa nuvem
          </Text>
          <RestoreDrawer />
        </VStack>
      </SettingsContent>
    </SettingsShell>
  );
}
