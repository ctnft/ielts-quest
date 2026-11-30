import type { Metadata } from "next";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { SideQuestHub } from "@/components/side-quests/SideQuestHub";

export const metadata: Metadata = { title: "Side Quests" };

export default function SideQuestsRoute() {
  return (
    <AppShell>
      <SideQuestHub />
    </AppShell>
  );
}
