import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsTrigger,
  TabsTriggerText,
} from "../ui/tabs";

export default function ProfileTabs() {
  return (
    <Tabs defaultValue="records" variant="underlined" className="bg-white border-b border-zinc-200 pb-8">
      <TabsList>
        <TabsTrigger value="records">
          <TabsTriggerText>Registros</TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="reflections">
          <TabsTriggerText>Reflexões</TabsTriggerText>
        </TabsTrigger>
        <TabsTrigger value="saved">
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
