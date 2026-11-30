import type { ReactNode } from "react";
import { Coins, MapPin, Shield, Sparkles, Zap, type LucideIcon } from "lucide-react";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { levelInfo } from "@/lib/game-store";
import type { WorldDef } from "@/lib/world-map";

function Stat({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-center gap-3 border-2 border-border-strong bg-surface p-3">
      <span className="grid size-10 shrink-0 place-items-center border-2 border-outline bg-xp-soft text-xp" aria-hidden="true">
        <Icon size={20} strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <p className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{label}</p>
        <p className="truncate text-base font-extrabold text-foreground">{children}</p>
      </div>
    </div>
  );
}

export type WorldHeaderProps = {
  /** XP and coins to display. While a reward is still being revealed these are the pre-reward values. */
  xp: number;
  coins: number;
  currentWorld: WorldDef;
  ready: boolean;
};

/** Realm title plus the player's current world, level, XP and coins (all from saved progress). */
export function WorldHeader({ xp, coins, currentWorld, ready }: WorldHeaderProps) {
  const { level, intoLevel, needed } = levelInfo(xp);

  return (
    <section aria-labelledby="realm-title" className="border-3 border-outline bg-accent-soft p-4 shadow-pixel-lg sm:p-6">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-xl">
          <p className="flex items-center gap-2 font-pixel text-pixel-xs leading-relaxed text-link">
            <Sparkles size={14} aria-hidden="true" /> HEY, ADVENTURER!
          </p>
          <h1 id="realm-title" className="mt-3 font-pixel text-pixel-lg leading-[1.6] text-foreground sm:text-pixel-xl">
            THE ENGLISH REALM
          </h1>
          <p className="mt-2 text-base leading-relaxed text-foreground-strong">
            Travel the path from Starter Meadow to the Speaking Arena. Each world trains one IELTS skill — clear its
            quest to earn XP and move your adventurer along the map.
          </p>
        </div>
        <ProgressBar
          className="w-full lg:max-w-64"
          value={ready ? intoLevel : 0}
          max={needed}
          tone="xp"
          label={`Progress to level ${level + 1}`}
          valueText={ready ? `${intoLevel} / ${needed} XP` : "—"}
          showLabel
        />
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={MapPin} label="CURRENT WORLD">
          {ready ? `${currentWorld.number} · ${currentWorld.name}` : "—"}
        </Stat>
        <Stat icon={Shield} label="PLAYER LEVEL">
          {ready ? `Level ${level}` : "—"}
        </Stat>
        <Stat icon={Zap} label="TOTAL XP">
          {ready ? <AnimatedNumber value={xp} suffix=" XP" /> : "—"}
        </Stat>
        <Stat icon={Coins} label="COINS">
          {ready ? <AnimatedNumber value={coins} suffix=" coins" /> : "—"}
        </Stat>
      </div>
    </section>
  );
}
