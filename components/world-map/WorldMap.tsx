"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Flag, Headphones, Mic, PenLine, type LucideIcon } from "lucide-react";
import { cx } from "@/lib/cx";
import type { GameProfile, PendingMapEvent } from "@/lib/game-store";
import {
  STATUS_LABEL,
  WORLDS,
  getCurrentWorldId,
  getDefaultSelectedWorldId,
  getNextQuestWorld,
  getWorldStatus,
  type WorldDef,
  type WorldId,
} from "@/lib/world-map";
import { RewardToast } from "@/components/game/RewardToast";
import { MapClouds, MapScenery, MAP_HEIGHT, MAP_WIDTH } from "./MapScenery";
import { TravellingSprite } from "./TravellingSprite";
import { QuestPanel } from "./QuestPanel";
import { WorldLegend } from "./WorldLegend";
import { WorldNode } from "./WorldNode";
import { WorldPath } from "./WorldPath";
import { STATUS_STYLE } from "./status";

export const WORLD_ICONS: Record<WorldId, LucideIcon> = {
  "starter-meadow": Flag,
  "reading-forest": BookOpen,
  "listening-island": Headphones,
  "writing-castle": PenLine,
  "speaking-arena": Mic,
};

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Interactive RPG world map: pixel terrain, travel path, quest markers, the player sprite
 * at their current location, a quest panel for the selected location and a legend.
 * All state shown here is derived from the saved profile.
 */
export type WorldMapProps = {
  profile: GameProfile;
  /** A finished quest not yet celebrated: the sprite walks from `travel.from` first. */
  travel: PendingMapEvent | null;
  /** Called when the travel animation has finished. */
  onTravelComplete: () => void;
  /** Rewards to show over the map, if any. */
  celebration: PendingMapEvent | null;
  onDismissCelebration: () => void;
};

export function WorldMap({ profile, travel, onTravelComplete, celebration, onDismissCelebration }: WorldMapProps) {
  const [selectedId, setSelectedId] = useState<WorldId | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<WorldId, HTMLElement>());

  const currentId = getCurrentWorldId(profile);
  const activeId = selectedId ?? getDefaultSelectedWorldId(profile);
  const activeWorld = WORLDS.find((world) => world.id === activeId) ?? WORLDS[0];
  const currentWorld = WORLDS.find((world) => world.id === currentId) ?? WORLDS[0];
  const currentIndex = WORLDS.indexOf(currentWorld);
  const nextQuest = getNextQuestWorld(profile);

  function select(world: WorldDef, { scroll = false, announce = true }: { scroll?: boolean; announce?: boolean } = {}) {
    setSelectedId(world.id);
    if (announce) {
      setAnnouncement(`${world.name}: ${STATUS_LABEL[getWorldStatus(world.id, profile)]}. Details shown in the quest panel.`);
    }
    if (scroll) {
      nodeRefs.current.get(world.id)?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }

  // On narrow screens the map scrolls sideways: start with the player's location in view.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const node = nodeRefs.current.get(currentId);
    if (!scroller || !node || scroller.scrollWidth <= scroller.clientWidth) return;
    const nodeRect = node.getBoundingClientRect();
    const scrollerRect = scroller.getBoundingClientRect();
    scroller.scrollLeft += nodeRect.left + nodeRect.width / 2 - (scrollerRect.left + scrollerRect.width / 2);
  }, [currentId]);

  return (
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
      <div className="min-w-0">
        <div className="relative border-3 border-outline bg-[var(--map-ocean)] shadow-pixel-lg">
          <div
            ref={scrollerRef}
            className="overflow-x-auto overscroll-x-contain [scrollbar-color:var(--color-outline)_var(--map-ocean-shallow)]"
          >
            <div className="relative aspect-[960/544] min-w-[640px]">
              <svg
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                className="absolute inset-0 size-full"
                shapeRendering="crispEdges"
                aria-hidden="true"
                focusable="false"
              >
                <MapScenery />
                <WorldPath completedLegs={currentIndex} />
                <TravellingSprite at={currentId} travelFrom={travel?.from ?? null} onArrive={onTravelComplete} />
                <MapClouds />
              </svg>

              <ul aria-label="Map locations" className="contents">
                {WORLDS.map((world) => (
                  <li key={world.id} className="contents">
                    <WorldNode
                      world={world}
                      icon={WORLD_ICONS[world.id]}
                      status={getWorldStatus(world.id, profile)}
                      selected={world.id === activeId}
                      isCurrent={world.id === currentId}
                      onSelect={(via) => select(world, { announce: via === "click" })}
                      registerRef={(el) => {
                        if (el) nodeRefs.current.set(world.id, el);
                        else nodeRefs.current.delete(world.id);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <span className="pointer-events-none absolute left-2 top-2 border-2 border-outline bg-surface px-2 py-1.5 font-pixel text-pixel-xs leading-none text-foreground">
            MAP 001 · ENGLISH REALM
          </span>

          {/* Reward celebration — announced politely, never steals focus */}
          {/* Small screens: below the map inside the frame. md+: over the map's right side,
              clear of the player who has just arrived on the left. */}
          <div
            aria-live="polite"
            className="flex justify-center md:pointer-events-none md:absolute md:inset-x-0 md:top-12 md:z-40 md:justify-end md:pr-4"
          >
            {celebration && (
              <div className="pointer-events-auto w-full p-2 md:w-[min(22rem,calc(100%-1rem))] md:p-0">
                <RewardToast reward={celebration} xpAfter={profile.xp} onDismiss={onDismissCelebration} />
              </div>
            )}
          </div>
        </div>

        {/* Quick select for small screens, where the map scrolls sideways */}
        <div className="mt-3 md:hidden">
          <p id="jump-label" className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">
            JUMP TO A LOCATION
          </p>
          <div role="group" aria-labelledby="jump-label" className="mt-2 flex flex-wrap gap-2">
            {WORLDS.map((world) => {
              const Icon = STATUS_STYLE[getWorldStatus(world.id, profile)].badgeIcon;
              return (
                <button
                  key={world.id}
                  type="button"
                  aria-pressed={world.id === activeId}
                  onClick={() => select(world, { scroll: true })}
                  className={cx(
                    "inline-flex min-h-11 items-center gap-1.5 border-2 border-outline px-3 text-sm font-bold",
                    world.id === activeId ? "bg-primary text-on-primary" : "bg-surface text-foreground",
                  )}
                >
                  <Icon size={14} strokeWidth={2.5} aria-hidden="true" />
                  {world.name}
                </button>
              );
            })}
          </div>
        </div>

        <WorldLegend className="mt-4" />
      </div>

      <QuestPanel
        world={activeWorld}
        icon={WORLD_ICONS[activeWorld.id]}
        status={getWorldStatus(activeWorld.id, profile)}
        isCurrent={activeWorld.id === currentId}
        profile={profile}
        nextQuest={nextQuest}
        onSelectWorld={(world) => select(world, { scroll: true })}
      />

      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
