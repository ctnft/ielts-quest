"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Library, Sparkles } from "lucide-react";
import { weakestSkill } from "@/lib/assessment/cefr-engine";
import { studyDateKey } from "@/lib/game-store";
import { dueWords, SIDE_QUEST_XP } from "@/lib/side-quest-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { useSideStore } from "@/lib/use-side-store";
import { recommendSideQuest, SIDE_QUESTS, type SideQuest } from "@/data/side-quests";

const ICON = { reading: Library, vocabulary: BookOpen } as const;

/** Side Quests: optional, independent practice. They give a little XP, never CEFR progress. */
export function SideQuestHub() {
  const profile = useGameProfile();
  const store = useSideStore();
  const ready = useHydrated();
  const weak = weakestSkill(profile.cefr);
  const recommended = recommendSideQuest(weak);
  const due = ready ? dueWords(store, studyDateKey()).length : 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">SIDE QUESTS</h1>
        <p className="mt-1 text-base text-foreground-strong">Optional practice with its own question bank — separate from Main Quest bosses and gates. Side Quests give a little XP but don&apos;t change your CEFR level.</p>
      </div>
      {ready && (
        <p className="flex items-center gap-2 border-l-4 border-outline bg-accent-soft p-3 font-bold text-foreground">
          <Sparkles size={18} aria-hidden="true" />
          {weak ? `Recommended for your focus skill (${weak}): ${recommended.title}` : `Recommended: ${recommended.title}`}
          {due > 0 ? ` · ${due} word${due > 1 ? "s" : ""} due for review` : ""}
        </p>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {SIDE_QUESTS.map((quest) => (
          <li key={quest.id}><QuestCard quest={quest} record={ready ? store.quests[quest.id] : undefined} /></li>
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">More Side Quests (idioms, listening, writing and speaking drills) are planned. Writing and Speaking feedback needs a scoring service that isn&apos;t connected yet.</p>
    </div>
  );
}

function QuestCard({ quest, record }: { quest: SideQuest; record?: { attempts: number; best: number; completedOn: string | null } }) {
  const Icon = ICON[quest.kind];
  return (
    <Link href={`/side-quests/${quest.id}`} className="group flex h-full flex-col gap-2 border-3 border-outline bg-surface p-4 shadow-pixel-lg hover:-translate-y-0.5">
      <span className="flex items-center gap-2 font-pixel text-pixel-xs text-link"><Icon size={16} aria-hidden="true" /> {quest.kind.toUpperCase()} · {quest.cefr}</span>
      <span className="text-lg font-extrabold text-foreground">{quest.title}</span>
      <span className="text-sm text-foreground-strong">{quest.description}</span>
      <span className="mt-auto flex items-center justify-between pt-2 text-sm font-bold">
        <span className="text-muted-foreground">{record?.attempts ? `Best ${record.best}%` : `About ${quest.minutes} min · +${SIDE_QUEST_XP} XP first clear`}</span>
        <ArrowRight size={18} aria-hidden="true" className="text-link transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}
