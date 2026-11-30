"use client";

import { ChevronsUp, Coins, MapPin, PartyPopper, Zap } from "lucide-react";
import { ACHIEVEMENTS, getLevel, type PendingMapEvent } from "@/lib/game-store";
import { getWorld } from "@/lib/world-map";
import { PixelButton } from "@/components/ui/PixelButton";
import { ACHIEVEMENT_ICONS } from "./achievement-icons";

export type RewardToastProps = {
  reward: PendingMapEvent;
  /** Total XP after the reward, to detect a level-up. */
  xpAfter: number;
  onDismiss: () => void;
};

/** Celebration card shown on the map after a quest. Does not take focus. */
export function RewardToast({ reward, xpAfter, onDismiss }: RewardToastProps) {
  const moved = reward.from !== reward.to;
  const levelBefore = getLevel(xpAfter - reward.xpGained);
  const levelAfter = getLevel(xpAfter);
  const title = reward.xpGained > 0 ? "QUEST CLEARED!" : "ACHIEVEMENT UNLOCKED!";

  return (
    <div className="w-full border-3 border-outline bg-surface p-4 shadow-pixel-lg motion-safe:animate-reward-pop">
      <p className="flex items-center gap-2 font-pixel text-pixel-sm leading-relaxed text-foreground">
        <PartyPopper size={18} aria-hidden="true" className="text-xp" />
        {title}
      </p>

      <ul className="mt-3 flex flex-col gap-2 text-base font-bold text-foreground">
        {reward.xpGained > 0 && (
          <li className="flex items-center gap-2">
            <Zap size={18} aria-hidden="true" className="text-xp" /> +{reward.xpGained} XP
          </li>
        )}
        {reward.coinsGained > 0 && (
          <li className="flex items-center gap-2">
            <Coins size={18} aria-hidden="true" className="text-xp" /> +{reward.coinsGained} coins
          </li>
        )}
        {levelAfter > levelBefore && (
          <li className="flex items-center gap-2 text-success">
            <ChevronsUp size={18} aria-hidden="true" /> Level up! You reached level {levelAfter}.
          </li>
        )}
        {moved && (
          <li className="flex items-center gap-2">
            <MapPin size={18} aria-hidden="true" className="text-link" /> You travelled to {getWorld(reward.to).name}.
          </li>
        )}
      </ul>

      {reward.achievements.length > 0 && (
        <div className="mt-3 border-t border-dashed border-border pt-3">
          <p className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">ACHIEVEMENTS</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {reward.achievements.map((id) => {
              const Icon = ACHIEVEMENT_ICONS[id];
              return (
                <li key={id} className="inline-flex items-center gap-1.5 border-2 border-outline bg-xp-soft px-2 py-1 text-sm font-bold text-xp">
                  <Icon size={14} aria-hidden="true" /> {ACHIEVEMENTS[id].title}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <PixelButton variant="secondary" size="sm" fullWidth className="mt-4" onClick={onDismiss}>
        Continue
      </PixelButton>
    </div>
  );
}
