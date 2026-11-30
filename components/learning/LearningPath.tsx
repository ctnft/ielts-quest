"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Compass, Lock, RotateCcw, Swords } from "lucide-react";
import { openWorlds } from "@/lib/assessment/cefr-engine";
import { computeNodeStates, type NodeState, type PathNode, type World } from "@/lib/curriculum-engine";
import type { GameProfile } from "@/lib/game-store";
import { LEARNING_REWARDS } from "@/lib/progression-config";
import { PATH, WORLDS } from "@/data/curriculum";
import { PixelLink } from "@/components/ui/PixelButton";
import { PlayerSprite } from "@/components/world-map/PlayerSprite";
import { KIND_META, SKILL_LABEL, lessonSkills } from "./lesson-meta";
import { LearningNode, NodeCard } from "./LearningNode";
import { UnitHeader } from "./UnitHeader";
import { UnitReward } from "./UnitReward";

/** Winding offsets (px) for consecutive nodes. */
const WIND = [0, 56, 84, 56, 0, -56, -84, -56];

export function usePathStates(profile: GameProfile) {
  return useMemo(() => {
    const passedLessons = new Set(Object.entries(profile.learning.lessons).filter(([, r]) => r.passedOn).map(([id]) => id));
    const openedChests = new Set(Object.keys(profile.learning.chests));
    const passedAssessments = new Set(profile.cefr.history.filter((h) => h.passed).map((h) => h.assessmentId));
    const levels = openWorlds(profile.cefr);
    const open = new Set(WORLDS.filter((world) => levels.includes(world.cefr)).map((world) => world.id));
    const states = computeNodeStates(PATH, { passedLessons, openedChests, passedAssessments, openWorlds: open });
    const current = PATH.find((node) => states.get(node.id) === "current") ?? null;
    return { states, current, open };
  }, [profile]);
}

function WorldBanner({ world, locked }: { world: World; locked: boolean }) {
  const c = (name: string) => ({ fill: `var(--map-${name})` });
  return (
    <section aria-labelledby={`${world.id}-name`} className="relative overflow-hidden border-3 border-outline shadow-pixel-lg">
      <svg viewBox="0 0 320 64" className="absolute inset-0 size-full" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden="true">
        <rect width="320" height="64" style={c(locked ? "stone" : "sky")} />
        <rect y="44" width="320" height="20" style={c(locked ? "stone-shade" : world.number === 3 ? "ocean" : "grass")} />
        {!locked && [20, 60, 250, 290].map((x) => (
          <g key={x}>
            <rect x={x + 6} y="34" width="4" height="12" style={c("trunk")} />
            <rect x={x} y="22" width="16" height="14" style={c("canopy")} />
          </g>
        ))}
        {!locked && <rect x="280" y="6" width="12" height="12" style={c("lighthouse-light")} />}
      </svg>
      <div className="relative bg-[color-mix(in_srgb,var(--color-surface)_88%,transparent)] p-4 sm:p-5">
        <p className="font-pixel text-pixel-xs leading-relaxed text-link">WORLD {String(world.number).padStart(2, "0")} · CEFR {world.cefr}</p>
        <h2 id={`${world.id}-name`} className="mt-1 font-pixel text-pixel-lg leading-relaxed text-foreground">{world.name.toUpperCase()}</h2>
        <p className="text-base font-bold text-foreground-strong">{world.stage} — {world.description}</p>
      </div>
    </section>
  );
}

/** The guided learning path: worlds → levels (units) → winding lesson nodes. */
export function LearningPath({ profile }: { profile: GameProfile }) {
  const { states, current, open } = usePathStates(profile);
  const [openId, setOpenId] = useState<string | null>(null);
  const scrolled = useRef(false);

  // Bring the current lesson into view once.
  useEffect(() => {
    if (scrolled.current || !current) return;
    scrolled.current = true;
    document.querySelector(`[data-node="${current.id}"]`)?.scrollIntoView({ block: "center", behavior: "instant" as ScrollBehavior });
  }, [current]);

  const meadowDone = WORLDS[0].units.every((unit) => unit.lessons.every((lesson) => profile.learning.lessons[lesson.id]?.passedOn));

  return (
    <div className="flex flex-col gap-8">
      {WORLDS.map((world) => {
        if (world.units.length === 0) {
          return (
            <div key={world.id} className="flex flex-col gap-3">
              <WorldBanner world={world} locked />
              <div className="border-3 border-dashed border-border-strong bg-surface p-4">
                <p className="flex items-center gap-2 font-bold text-foreground">
                  <Lock size={16} aria-hidden="true" />
                  {meadowDone ? "New lessons for this world are coming in a future update." : "Clear the Meadow Gate checkpoint in World 01 first."}
                </p>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {world.planned.map((plan) => (
                    <li key={plan.title} className="border-2 border-border-strong bg-sunken p-3">
                      <p className="font-extrabold text-foreground-strong">{plan.title}</p>
                      <p className="text-sm text-muted-foreground">{plan.focus.join(" · ")}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-muted-foreground">
                  Want full IELTS tasks now? Try the <Link className="font-bold text-link underline" href="/exam-lab">Exam Lab</Link>.
                </p>
              </div>
            </div>
          );
        }
        let index = 0;
        const worldOpen = open.has(world.id);
        return (
          <div key={world.id} className="flex flex-col gap-6">
            <WorldBanner world={world} locked={false} />
            {!worldOpen && (
              <div className="border-3 border-dashed border-border-strong bg-surface p-4">
                <p className="flex items-center gap-2 font-bold text-foreground"><Lock size={16} aria-hidden="true" /> This CEFR {world.cefr} world opens with evidence, not XP.</p>
                <p className="mt-1 text-sm text-foreground-strong">It opens when your Reading and Listening estimates reach {world.cefr} (placement test) or when you pass every part of the gate below it.</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <PixelLink href="/placement" size="sm" icon={Compass}>{profile.cefr.placementDone ? "Retake placement" : "Take the placement test"}</PixelLink>
                  <PixelLink href="/cefr" size="sm" variant="secondary">CEFR Journey</PixelLink>
                </div>
              </div>
            )}
            {world.units.map((unit) => {
              const unitNodes = PATH.filter((node) => node.unit.id === unit.id);
              const unitLocked = unitNodes.every((node) => states.get(node.id) === "locked");
              return (
                <div key={unit.id} className="flex flex-col gap-6">
                  <UnitHeader unit={unit} profile={profile} locked={unitLocked} />
                  <ol className="flex flex-col items-center gap-7 py-2" aria-label={`Level ${unit.number} lessons`}>
                    {unitNodes.map((node) => {
                      const offset = WIND[index++ % WIND.length];
                      return (
                        <PathNodeItem
                          key={node.id}
                          node={node}
                          state={states.get(node.id) ?? "locked"}
                          offset={offset}
                          profile={profile}
                          open={openId === node.id}
                          onToggle={() => setOpenId((id) => (id === node.id ? null : node.id))}
                        />
                      );
                    })}
                  </ol>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function PathNodeItem({ node, state, offset, profile, open, onToggle }: { node: PathNode; state: NodeState; offset: number; profile: GameProfile; open: boolean; onToggle: () => void }) {
  if (node.kind === "boss") {
    const attempts = profile.cefr.history.filter((h) => h.assessmentId === node.boss.assessmentId);
    const best = attempts.reduce((max, h) => Math.max(max, h.percent), 0);
    return (
      <LearningNode id={node.id} title={node.boss.title} kindLabel="Unit Boss" icon={<Swords size={30} aria-hidden="true" />} state={state} offset={offset} open={open} onToggle={onToggle}>
        <NodeCard
          heading={node.boss.title}
          kindLabel={`Level ${node.unit.number} · Unit Boss · CEFR ${node.world.cefr}`}
          objective={`An IELTS-style ${node.boss.skill} challenge on an unseen text. Pass mark ${node.boss.passPercent}% (provisional).${attempts.length ? ` Best so far: ${best}%.` : ""}`}
          minutes={node.boss.minutes}
          skills={[node.boss.skill]}
          reward="Evidence of skill — no XP. Opens the next part of the Main Quest."
          action={
            state === "locked" ? (
              <p className="flex items-center gap-2 border-l-4 border-outline bg-sunken p-3 text-sm font-bold text-foreground">
                <Lock size={16} aria-hidden="true" /> Pass every lesson of this level to face the boss.
              </p>
            ) : (
              <PixelLink href={`/assess/${node.boss.formId}`} fullWidth icon={state === "completed" ? RotateCcw : Swords} iconPosition={state === "completed" ? "start" : "end"}>
                {state === "completed" ? "Fight again" : attempts.length ? "Try again" : "Face the boss"}
              </PixelLink>
            )
          }
        />
      </LearningNode>
    );
  }
  if (node.kind === "chest") {
    const Icon = KIND_META.chest.icon;
    return (
      <LearningNode id={node.id} title={`Level ${node.unit.number} chest`} kindLabel="Unit chest" icon={<Icon size={30} aria-hidden="true" />} state={state} offset={offset} open={open} onToggle={onToggle}>
        <UnitReward unit={node.unit} state={state} />
      </LearningNode>
    );
  }
  const { lesson } = node;
  const meta = KIND_META[lesson.kind];
  const Icon = meta.icon;
  const record = profile.learning.lessons[lesson.id];
  const passed = Boolean(record?.passedOn);
  const reward = passed
    ? "XP already earned — practise for stars"
    : `+${LEARNING_REWARDS.lessonFirstClear} XP · +${LEARNING_REWARDS.firstAttemptAccuracyBonus} for 80% first try`;
  return (
    <LearningNode
      id={lesson.id}
      title={lesson.title}
      kindLabel={meta.label}
      icon={<Icon size={30} aria-hidden="true" />}
      state={state}
      stars={record?.stars ?? 0}
      offset={offset}
      open={open}
      onToggle={onToggle}
      companion={
        state === "current" ? (
          <span className="pointer-events-none absolute -left-16 bottom-0 motion-safe:animate-pixel-bob" aria-hidden="true">
            <PlayerSprite className="h-14 w-auto" />
          </span>
        ) : undefined
      }
    >
      <NodeCard
        heading={lesson.title}
        kindLabel={`Level ${node.unit.number} · ${meta.label}`}
        objective={lesson.objective}
        minutes={lesson.minutes}
        skills={lessonSkills(lesson).map((skill) => SKILL_LABEL[skill])}
        reward={reward}
        action={
          state === "locked" ? (
            <p className="flex items-center gap-2 border-l-4 border-outline bg-sunken p-3 text-sm font-bold text-foreground">
              <Lock size={16} aria-hidden="true" /> Finish the lesson before this one to unlock it.
            </p>
          ) : (
            <PixelLink href={`/learn/${lesson.id}`} fullWidth icon={passed ? RotateCcw : ArrowRight} iconPosition={passed ? "start" : "end"}>
              {passed ? "Practise again" : record?.attempts ? "Try again" : "Start lesson"}
            </PixelLink>
          )
        }
      />
    </LearningNode>
  );
}
