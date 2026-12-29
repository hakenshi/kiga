import SettingsShell from "@/components/settings";
import SettingsHeader from "@/components/settings/header";
import SettingsTitle from "@/components/settings/list/title";
import { Link } from "expo-router";
import { ArrowLeftIcon } from "lucide-react-native";

export default function PrivacyPage() {
  return (
    <SettingsShell>
      <SettingsHeader>
        <SettingsTitle>
          Privacidade
        </SettingsTitle>
      </SettingsHeader>
    </SettingsShell>
  )
}
