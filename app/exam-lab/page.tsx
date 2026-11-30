"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Check, Headphones, LockKeyhole, Map, PenLine, type LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";
import { getWritingProgress, isQuestCompleted, isWritingUnlocked, LISTENING_QUEST_ID, READING_QUEST_ID } from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { AppShell } from "@/components/navigation/LearningNavigation";

type Lab = { href: string; icon: LucideIcon; title: string; detail: string; status: string; done: boolean; locked?: string };

/** EXAM LAB — the full IELTS-style modules, kept for learners ready for exam conditions. */
export default function ExamLabPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const writing = getWritingProgress(profile);
  const labs: Lab[] = [
    { href: "/reading", icon: BookOpen, title: "Reading test", detail: "A full passage with 5 IELTS-style questions. Pass with 3/5.", status: isQuestCompleted(profile, READING_QUEST_ID) ? "Cleared" : "Not cleared", done: isQuestCompleted(profile, READING_QUEST_ID) },
    { href: "/listening", icon: Headphones, title: "Listening test", detail: "A phone conversation with form, time, sentence and matching questions.", status: isQuestCompleted(profile, LISTENING_QUEST_ID) ? "Cleared" : "Not cleared", done: isQuestCompleted(profile, LISTENING_QUEST_ID) },
    {
      href: "/writing",
      icon: PenLine,
      title: "Writing Kingdom",
      detail: "Academic and General Training Task 1, and Task 2 essays, with a timer and self-assessment.",
      status: `${writing.completed} / ${writing.total} tasks`,
      done: writing.castleCleared,
      locked: isWritingUnlocked(profile) ? undefined : "Clear the Reading test (3/5) to open",
    },
  ];
  return (
    <AppShell>
      <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">EXAM LAB</h1>
      <p className="mt-1 max-w-2xl text-base text-foreground-strong">
        Full IELTS-style tasks with exam timing and word limits. They&apos;re challenging for beginners — the learning path builds
        the skills step by step. Your earlier results and writing drafts are all here.
      </p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {labs.map(({ href, icon: Icon, title, detail, status, done, locked }) => (
          <li key={href}>
            <Link href={href} className="group flex h-full flex-col gap-3 border-3 border-outline bg-surface p-4 shadow-pixel-lg hover:-translate-y-0.5">
              <span className={cx("grid size-12 place-items-center border-2 border-outline", done ? "bg-success text-on-secondary" : "bg-secondary text-on-secondary")} aria-hidden="true">
                {done ? <Check size={24} /> : <Icon size={24} />}
              </span>
              <span className="text-lg font-extrabold text-foreground">{title}</span>
              <span className="text-sm text-muted-foreground">{detail}</span>
              <span className="mt-auto flex items-center justify-between gap-2 text-sm font-bold">
                <span className={locked ? "flex items-center gap-1 text-muted-foreground" : done ? "text-success" : "text-foreground-strong"}>
                  {locked ? <><LockKeyhole size={14} aria-hidden="true" /> {locked}</> : ready ? status : "—"}
                </span>
                <ArrowRight size={18} aria-hidden="true" className="text-link transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <Link href="/map" className="mt-6 inline-flex min-h-11 items-center gap-2 font-bold text-link">
        <Map size={18} aria-hidden="true" /> These tests also appear on the Adventure Map
      </Link>
    </AppShell>
  );
}
