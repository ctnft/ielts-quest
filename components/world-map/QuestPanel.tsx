import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Clock3, LockKeyhole, MapPin, RotateCcw } from "lucide-react";
import { cx } from "@/lib/cx";
import {
  FIRST_CLEAR_BONUS,
  QUESTS,
  WRITING_PRACTICE_XP,
  XP_PER_CORRECT,
  getWritingProgress,
  isQuestCompleted,
  maxQuestXP,
  type GameProfile,
} from "@/lib/game-store";
import { STATUS_LABEL, type WorldDef, type WorldStatus } from "@/lib/world-map";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { STATUS_STYLE } from "./status";

export type QuestPanelProps = {
  world: WorldDef;
  icon: LucideIcon;
  status: WorldStatus;
  isCurrent: boolean;
  profile: GameProfile;
  /** Next quest to point to from the start area, if any. */
  nextQuest: WorldDef | null;
  onSelectWorld: (world: WorldDef) => void;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5 border-t border-dashed border-border py-3 first:border-t-0 first:pt-0">
      <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{label}</dt>
      <dd className="text-base text-foreground">{children}</dd>
    </div>
  );
}

function Notice({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-3 border-l-4 border-outline bg-sunken p-3" role="note">
      <Icon size={20} strokeWidth={2.5} aria-hidden="true" className="mt-0.5 shrink-0 text-foreground" />
      <div>
        <p className="font-extrabold text-foreground">{title}</p>
        <p className="mt-1 text-sm leading-normal text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

/** Details and the call to action for the selected map location. */
export function QuestPanel({ world, icon: Icon, status, isCurrent, profile, nextQuest, onSelectWorld }: QuestPanelProps) {
  const style = STATUS_STYLE[status];
  const BadgeIcon = style.badgeIcon;
  const quest = world.questId ? QUESTS[world.questId] : null;
  const record = quest ? profile.questRecords[quest.id] : undefined;
  const cleared = quest ? isQuestCompleted(profile, quest.id) : false;
  const inProgress = status === "in-progress";
  const skillLabel = world.skill ?? "";
  const isWriting = world.id === "writing-castle";
  const writing = getWritingProgress(profile);
  const headingId = "quest-panel-title";

  return (
    <section
      aria-labelledby={headingId}
      className="flex flex-col border-3 border-outline bg-surface shadow-pixel-lg"
    >
      <header className="flex items-start gap-3 border-b-3 border-outline bg-paper p-4 sm:p-5">
        <span className={cx("grid size-12 shrink-0 place-items-center border-3 border-outline shadow-pixel-offset", style.marker)}>
          <Icon size={24} strokeWidth={2.4} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">
            WORLD {world.number}
            {world.skill ? ` · ${world.skill.toUpperCase()}` : " · START"}
          </p>
          <h3 id={headingId} className="mt-1 text-xl leading-tight text-foreground">
            {world.name}
          </h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className={cx("inline-flex items-center gap-1.5 px-2 py-1 text-sm font-bold", style.chip)}>
              <BadgeIcon size={14} strokeWidth={2.5} aria-hidden="true" />
              {STATUS_LABEL[status]}
            </span>
            {isCurrent && (
              <span className="inline-flex items-center gap-1.5 bg-xp-soft px-2 py-1 text-sm font-bold text-xp">
                <MapPin size={14} strokeWidth={2.5} aria-hidden="true" />
                You are here
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
        <div>
          <p className="font-bold text-foreground">{world.tagline}</p>
          <p className="mt-1 leading-relaxed text-muted-foreground">{world.description}</p>
        </div>

        <dl>
          <Row label="IELTS SKILL">{world.skill ?? "None — this is the starting area"}</Row>
          {quest && (
            <Row label="QUEST">
              <span className="font-bold">{quest.title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {quest.difficulty} · {quest.questionCount} questions · about {quest.minutes} min
              </span>
            </Row>
          )}
          {isWriting && (
            <Row label="QUESTS">
              <span className="font-bold">{writing.total} writing tasks</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                Academic &amp; General Training Task 1 · Task 2 essays · 20–40 min each
              </span>
            </Row>
          )}
          <Row label="PROGRESS">
            {isWriting && status !== "locked" ? (
              <>
                <ProgressBar
                  value={writing.completed}
                  max={writing.total}
                  label="Writing tasks completed"
                  valueText={`${writing.completed} / ${writing.total} tasks`}
                  showLabel
                />
                <p className="mt-2 text-sm text-muted-foreground">
                  Task 1: {writing.task1Completed} · Task 2: {writing.task2Completed}.{" "}
                  {writing.castleCleared ? "Castle cleared!" : "Complete one Task 1 and one Task 2 to clear the castle."}
                </p>
              </>
            ) : quest ? (
              <>
              <ProgressBar
                value={cleared ? 1 : 0}
                max={1}
                label={`${skillLabel} quests cleared`}
                valueText={cleared ? "1 / 1 quest cleared" : "0 / 1 quest cleared"}
                showLabel
              />
              {record && record.attempts > 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {record.bestCorrect === null
                    ? "Best score not recorded (cleared before scores were saved)"
                    : `Best score ${record.bestCorrect} / ${record.total}`}
                  {` · ${record.attempts} ${record.attempts === 1 ? "attempt" : "attempts"}`}
                </p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                {inProgress
                  ? `Not passed yet — score ${quest.passingScore} / ${quest.questionCount} or better to clear it.`
                  : `Pass mark: ${quest.passingScore} / ${quest.questionCount} correct.`}
              </p>
              </>
            ) : status === "start" ? (
              "Journey started"
            ) : (
              "Not available yet"
            )}
          </Row>
          <Row label="REWARD">
            {isWriting ? (
              <>
                <span className="font-bold">{WRITING_PRACTICE_XP + FIRST_CLEAR_BONUS} XP per new task</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {WRITING_PRACTICE_XP} XP practice + {FIRST_CLEAR_BONUS} XP first-clear bonus, once per task, when your answer reaches the
                  minimum word count. Writing is not graded automatically.
                </span>
              </>
            ) : quest ? (
              cleared ? (
                <>
                  <span className="font-bold">First-clear reward collected</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    Replays are for practice and don&apos;t award XP.
                  </span>
                </>
              ) : (
                <>
                  <span className="font-bold">Up to {maxQuestXP(quest.id)} XP</span>
                  <span className="mt-0.5 block text-sm text-muted-foreground">
                    {XP_PER_CORRECT} XP per correct answer + {FIRST_CLEAR_BONUS} XP first-clear bonus, awarded when you
                    first pass ({quest.passingScore} / {quest.questionCount} or better).
                  </span>
                </>
              )
            ) : (
              "No reward yet"
            )}
          </Row>
        </dl>

        <div className="mt-auto">
          {isWriting && status === "locked" ? (
            <Notice icon={LockKeyhole} title="Locked — clear the Reading Forest first">
              Score 3 / 5 or better in the Reading Forest to open the Writing Castle. Listening Island is not required.
            </Notice>
          ) : isWriting && world.href ? (
            <PixelLink href={world.href} fullWidth icon={ArrowRight}>
              {writing.completed > 0 || writing.practised ? "Continue writing" : "Enter Writing Kingdom"}
            </PixelLink>
          ) : quest && world.href ? (
            <PixelLink
              href={world.href}
              fullWidth
              icon={cleared || inProgress ? RotateCcw : ArrowRight}
              iconPosition={cleared || inProgress ? "start" : "end"}
            >
              {cleared ? "Replay quest" : inProgress ? "Try again" : "Start quest"}
            </PixelLink>
          ) : status === "coming-soon" ? (
            <Notice icon={Clock3} title="Coming soon">
              {world.name} isn&apos;t playable yet. Its quests are still being built.
            </Notice>
          ) : status === "locked" ? (
            <Notice icon={LockKeyhole} title="Locked area">
              {world.name} isn&apos;t available in this version of IELTS Quest yet.
            </Notice>
          ) : nextQuest ? (
            <PixelButton variant="secondary" fullWidth icon={ArrowRight} onClick={() => onSelectWorld(nextQuest)}>
              Next stop: {nextQuest.name}
            </PixelButton>
          ) : (
            <Notice icon={MapPin} title="All open quests cleared">
              New worlds will open in future updates.
            </Notice>
          )}
        </div>
      </div>
    </section>
  );
}
