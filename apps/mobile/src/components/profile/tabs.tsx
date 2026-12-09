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
      className="border-b border-border/85 pb-8"
    >
      <TabsList className="bg-transparent">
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
