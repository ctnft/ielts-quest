import { Coins, LockKeyhole } from "lucide-react";
import { cx } from "@/lib/cx";
import { ACHIEVEMENTS, ACHIEVEMENT_IDS, type GameProfile } from "@/lib/game-store";
import { ACHIEVEMENT_ICONS } from "./achievement-icons";

const dateLabel = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** All achievements with their reward and whether the player has unlocked them. */
export function AchievementList({ profile, ready }: { profile: GameProfile; ready: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {ACHIEVEMENT_IDS.map((id) => {
        const achievement = ACHIEVEMENTS[id];
        const unlockedOn = ready ? profile.achievements[id] : undefined;
        const Icon = unlockedOn ? ACHIEVEMENT_ICONS[id] : LockKeyhole;
        return (
          <li
            key={id}
            className={cx(
              "flex gap-3 border-2 p-3",
              unlockedOn ? "border-outline bg-xp-soft shadow-pixel-offset" : "border-border-strong bg-surface",
            )}
          >
            <span
              className={cx(
                "grid size-11 shrink-0 place-items-center border-2",
                unlockedOn ? "border-outline bg-primary text-on-primary" : "border-border-strong bg-sunken text-muted-foreground",
              )}
              aria-hidden="true"
            >
              <Icon size={22} strokeWidth={2.4} />
            </span>
            <div className="min-w-0">
              <p className="font-extrabold text-foreground">{achievement.title}</p>
              <p className="text-sm leading-snug text-muted-foreground">{achievement.description}</p>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-bold">
                <span className="inline-flex items-center gap-1 text-xp">
                  <Coins size={14} aria-hidden="true" /> {achievement.coins} coins
                </span>
                <span className={unlockedOn ? "text-success" : "text-muted-foreground"}>
                  {unlockedOn ? `Unlocked ${dateLabel(unlockedOn)}` : "Locked"}
                </span>
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
