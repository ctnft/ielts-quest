"use client";

import { Coins, Flame, Shield, Zap } from "lucide-react";
import { cx } from "@/lib/cx";
import { getEffectiveStreak, levelInfo } from "@/lib/game-store";
import { setDailyGoal } from "@/lib/learning-actions";
import { DAILY_GOAL_OPTIONS } from "@/lib/progression-config";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { AppShell } from "@/components/navigation/LearningNavigation";
import { AchievementList } from "@/components/game/AchievementList";
import { PlayerSprite } from "@/components/world-map/PlayerSprite";

/** PROFILE — your adventurer, settings and data. */
export default function ProfilePage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const stats = [
    { label: "LEVEL", value: ready ? levelInfo(profile.xp).level : "–", icon: Shield },
    { label: "TOTAL XP", value: ready ? profile.xp.toLocaleString("en") : "–", icon: Zap },
    { label: "STREAK", value: ready ? getEffectiveStreak(profile) : "–", icon: Flame },
    { label: "COINS", value: ready ? profile.coins : "–", icon: Coins },
  ];
  return (
    <AppShell>
      <section className="flex items-center gap-4 border-3 border-outline bg-accent-soft p-4 shadow-pixel-lg sm:p-6">
        <PlayerSprite className="h-20 w-auto" />
        <div>
          <h1 className="font-pixel text-pixel-lg leading-relaxed text-foreground">ADVENTURER</h1>
          <p className="text-base text-foreground-strong">Learning English on the road to IELTS.</p>
        </div>
      </section>

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="border-2 border-border-strong bg-surface p-3">
            <dt className="flex items-center gap-1.5 font-pixel text-pixel-xs text-muted-foreground"><Icon size={14} aria-hidden="true" /> {label}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-foreground">{value}</dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="goal-setting" className="mt-6 border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
        <h2 id="goal-setting" className="font-pixel text-pixel-sm leading-relaxed text-foreground">DAILY GOAL</h2>
        <div role="radiogroup" aria-labelledby="goal-setting" className="mt-3 flex flex-wrap gap-2">
          {DAILY_GOAL_OPTIONS.map((minutes) => {
            const on = ready && profile.learning.dailyGoalMinutes === minutes;
            return (
              <button key={minutes} type="button" role="radio" aria-checked={on} onClick={() => setDailyGoal(minutes)}
                className={cx("min-h-12 min-w-24 border-2 border-b-4 px-4 text-base font-bold", on ? "border-secondary bg-secondary text-on-secondary" : "border-border-strong bg-surface text-foreground")}>
                {minutes} min
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Time spent in lessons and reviews counts towards your goal.</p>
      </section>

      <section aria-labelledby="profile-achievements" className="mt-6">
        <h2 id="profile-achievements" className="font-pixel text-pixel-sm leading-relaxed text-foreground">ACHIEVEMENTS</h2>
        <div className="mt-3"><AchievementList profile={profile} ready={ready} /></div>
      </section>

      <section aria-labelledby="data-note" className="mt-6 border-2 border-border-strong bg-surface p-4">
        <h2 id="data-note" className="font-pixel text-pixel-xs leading-relaxed text-foreground">YOUR DATA</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Progress, writing drafts and speaking recordings stay in this browser on this device. Nothing is uploaded. Clearing
          your browser data resets your progress.
        </p>
      </section>
    </AppShell>
  );
}
