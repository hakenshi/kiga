import { Link } from "expo-router";
import NoteList from "@/components/note/note-list";
import FloatingActionButton from "@/components/common/floating-action-button";
import { View } from "react-native";
import { Fragment } from "react";
import HomeHeader from "@/components/home/header";

export default function HomePage() {
  return (
    <View className={"bg-card flex-1"}>
      <HomeHeader />
      <View className="flex-1 bg-background">
        <NoteList />
        <Link href="/home/new-note" asChild>
          <FloatingActionButton />
        </Link>
      </View>
    </View>
  );
}
