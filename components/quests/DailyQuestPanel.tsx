"use client";

import { useState } from "react";
import { CalendarCheck, Check, Gift, Target } from "lucide-react";
import { cx } from "@/lib/cx";
import { questProgress, questsForDate } from "@/lib/daily-quests";
import { studyDateKey } from "@/lib/game-store";
import { claimDailyQuest, claimedQuests, todayActivity } from "@/lib/learning-actions";
import { LEARNING_REWARDS } from "@/lib/progression-config";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { ProgressBar } from "@/components/ui/ProgressBar";

/** Today's learning-time goal. */
export function DailyGoalCard() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const today = ready ? studyDateKey() : null;
  const minutes = today ? Math.floor(todayActivity(profile, today).seconds / 60) : 0;
  const goal = profile.learning.dailyGoalMinutes;
  const met = minutes >= goal;
  return (
    <section aria-labelledby="daily-goal" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
      <h2 id="daily-goal" className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
        <CalendarCheck size={16} aria-hidden="true" /> DAILY GOAL
      </h2>
      <ProgressBar
        className="mt-3"
        value={Math.min(minutes, goal)}
        max={goal}
        tone={met ? "progress" : "xp"}
        label="Minutes learned today"
        valueText={ready ? `${minutes} / ${goal} min` : "—"}
        showLabel
      />
      <p className={cx("mt-2 text-sm", met ? "font-bold text-success" : "text-muted-foreground")}>
        {met ? "Goal reached — great work today!" : "Lessons and reviews count towards your goal."}
      </p>
    </section>
  );
}

/** Three daily quests with progress and a claim button (+10 XP each, once). */
export function DailyQuestPanel({ title = "DAILY QUESTS" }: { title?: string }) {
  const profile = useGameProfile();
  const ready = useHydrated();
  const [message, setMessage] = useState<string | null>(null);
  const today = ready ? studyDateKey() : null;
  if (!today) {
    return (
      <section className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
        <h2 className="font-pixel text-pixel-xs text-foreground">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">Loading today&apos;s quests…</p>
      </section>
    );
  }
  const activity = todayActivity(profile, today);
  const claimed = claimedQuests(profile, today);
  return (
    <section aria-labelledby="daily-quests" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg">
      <h2 id="daily-quests" className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
        <Target size={16} aria-hidden="true" /> {title}
      </h2>
      <ul className="mt-3 flex flex-col gap-3">
        {questsForDate(today).map((quest) => {
          const progress = questProgress(quest, activity);
          const isClaimed = claimed.includes(quest.id);
          const unit = quest.id === "accuracy" ? "%" : "";
          return (
            <li key={quest.id} className={cx("border-2 p-3", isClaimed ? "border-success bg-success-soft" : "border-border-strong bg-surface")}>
              <p className="font-bold text-foreground">{quest.title}</p>
              <ProgressBar
                className="mt-2"
                size="sm"
                value={progress.value}
                max={quest.target}
                label={quest.title}
                valueText={`${progress.value}${unit} / ${quest.target}${unit}`}
                showLabel={false}
              />
              <div className="mt-2 flex items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">{progress.value}{unit} / {quest.target}{unit}</span>
                {isClaimed ? (
                  <span className="inline-flex items-center gap-1 font-bold text-success"><Check size={14} aria-hidden="true" /> Claimed</span>
                ) : (
                  <button
                    type="button"
                    disabled={!progress.done}
                    onClick={() => {
                      const r = claimDailyQuest(quest.id);
                      setMessage(r.claimed ? `+${r.earnedXP} XP — quest complete!` : null);
                    }}
                    className="inline-flex min-h-10 items-center gap-1.5 border-2 border-b-4 border-outline bg-primary px-3 font-bold text-on-primary disabled:cursor-not-allowed disabled:border-border-strong disabled:bg-sunken disabled:text-muted-foreground"
                  >
                    <Gift size={14} aria-hidden="true" /> Claim +{LEARNING_REWARDS.dailyQuest} XP
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">{message ?? "New quests every day (Asia/Jakarta time)."}</p>
    </section>
  );
}
