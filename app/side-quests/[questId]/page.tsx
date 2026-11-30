import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSideQuest, SIDE_QUESTS } from "@/data/side-quests";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { SideQuestRunner } from "@/components/side-quests/SideQuestRunner";

type Props = { params: Promise<{ questId: string }> };

export function generateStaticParams() {
  return SIDE_QUESTS.map((quest) => ({ questId: quest.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { questId } = await params;
  return { title: getSideQuest(questId)?.title ?? "Side Quest" };
}

export default async function SideQuestRoute({ params }: Props) {
  const { questId } = await params;
  if (!getSideQuest(questId)) notFound();
  return (
    <AppShell>
      <SideQuestRunner questId={questId} />
    </AppShell>
  );
}
