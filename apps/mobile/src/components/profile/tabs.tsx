import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
  TabsTriggerText,
} from "../ui/tabs";

export type ProfileTab = "notes" | "threads" | "liked" | "media";

interface ProfileTabsProps {
  value: ProfileTab;
  onChange: (tab: ProfileTab) => void;
}

export default function ProfileTabs({ value, onChange }: ProfileTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onChange(v as ProfileTab)}
      defaultValue="notes"
      variant="underlined"
      className="bg-white border-b border-zinc-200 pb-8"
    >
      <TabsList>
        <TabsTrigger value="notes">
          <TabsTriggerText>Registros</TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="threads">
          <TabsTriggerText>Reflexões</TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="liked">
          <TabsTriggerText>Guardados</TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="media">
          <TabsTriggerText>Mídia</TabsTriggerText>
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
    </Tabs>
  );
}
