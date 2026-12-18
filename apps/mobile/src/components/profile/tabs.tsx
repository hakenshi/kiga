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
        <TabsTrigger value="notes" className="px-1">
          <TabsTriggerText
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Registros
          </TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="threads" className="px-1">
          <TabsTriggerText
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Reflexões
          </TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="liked" className="px-1">
          <TabsTriggerText
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Guardados
          </TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="media" className="px-1">
          <TabsTriggerText
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.85}
          >
            Mídia
          </TabsTriggerText>
        </TabsTrigger>
        <TabsIndicator />
      </TabsList>
    </Tabs>
  );
}
