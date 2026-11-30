"use client";

import type { Ref } from "react";
import { ArrowRight, Check, ChevronsUp, Coins, Flame, RotateCcw, Star, Target, Trophy, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { ACHIEVEMENTS, getLevel, type QuestCompletion } from "@/lib/game-store";
import {
  formatAnswer,
  formatCorrectAnswer,
  isAnswerCorrect,
  type ListeningAnswer,
  type ListeningQuest,
} from "@/lib/listening";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { ACHIEVEMENT_ICONS } from "@/components/game/achievement-icons";
import { AudioPlayer } from "./AudioPlayer";
import { Transcript } from "./Transcript";

export type ListeningResultProps = {
  quest: ListeningQuest;
  answers: ListeningAnswer[];
  completion: QuestCompletion;
  /** Total XP now saved (for the level stat). */
  xp: number;
  onRetry: () => void;
  headingRef?: Ref<HTMLHeadingElement>;
};

const KICKER = { "not-passed": "NEED MORE PRACTICE", passed: "QUEST COMPLETED", perfect: "PERFECT LISTENER" } as const;

/** Score, rewards, answer review with explanations, and the transcript. */
export function ListeningResult({ quest, answers, completion, xp, onRetry, headingRef }: ListeningResultProps) {
  const { correct, total, outcome, passingScore, earnedXP, firstClear } = completion;
  const accuracy = Math.round((correct / total) * 100);
  const failed = outcome === "not-passed";

  return (
    <section aria-labelledby="listening-result-title" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-7">
      <div className="text-center">
        <span
          className="mx-auto grid size-18 place-items-center border-3 border-outline bg-xp-soft text-xp shadow-pixel-offset motion-safe:animate-reward-pop"
          aria-hidden="true"
        >
          {failed ? <Target size={38} /> : <Trophy size={38} />}
        </span>
        <p className="mt-4 font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{KICKER[outcome]}</p>
        <h2
          id="listening-result-title"
          ref={headingRef}
          tabIndex={-1}
          className="mt-2 font-pixel text-pixel-lg leading-relaxed text-foreground"
        >
          {correct} / {total} CORRECT
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-base leading-relaxed text-muted-foreground">
          {outcome === "perfect"
            ? "Perfect listening! You caught every detail of the call."
            : outcome === "passed"
              ? "Quest cleared! Check the explanations to see what you missed."
              : `You need at least ${passingScore} / ${total} correct to clear Listening Island. Read the explanations and transcript, then try again.`}
        </p>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-2.5">
        {[
          { label: "ACCURACY", value: <>{accuracy}%</> },
          { label: "XP EARNED", value: <AnimatedNumber value={earnedXP} initialFrom={0} prefix="+" /> },
          { label: "PLAYER LEVEL", value: <>{getLevel(xp)}</> },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-2 border-2 border-border-strong bg-sunken px-2 py-3">
            <dt className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">{stat.label}</dt>
            <dd className="font-pixel text-pixel-md text-foreground">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex gap-3 border-2 border-outline bg-xp-soft p-3 text-left motion-safe:animate-reward-pop">
        <span className="mt-0.5 text-xp" aria-hidden="true">
          {failed ? <RotateCcw size={22} /> : <Star size={22} fill="currentColor" />}
        </span>
        <div>
          <p className="font-pixel text-pixel-xs leading-relaxed text-xp">
            {failed ? "NOT PASSED YET" : firstClear ? "FIRST CLEAR REWARD!" : "PRACTICE COMPLETE"}
          </p>
          <p className="mt-1 text-sm leading-normal text-foreground">
            {failed
              ? !completion.profile.completedQuests.includes(completion.questId)
                ? `No XP this time — XP is awarded the first time you pass with ${passingScore} / ${total} or better. Your best score has been saved.`
                : "Listening Island stays cleared. This practice run doesn't award XP."
              : firstClear
                ? `You earned ${earnedXP} XP. Listening Island is now cleared and your progress is saved in this browser.`
                : "You already collected the first-clear XP for this quest. Replays are for practice and don't award XP."}
          </p>
        </div>
      </div>

      <ul className="mt-3 flex flex-col gap-2" aria-label="Quest rewards">
        {completion.newAchievements.map((id, index) => {
          const Icon = ACHIEVEMENT_ICONS[id];
          return (
            <li
              key={id}
              className="flex items-center gap-3 border-2 border-outline bg-xp-soft p-3 motion-safe:animate-reward-pop"
              style={{ animationDelay: `${200 + index * 150}ms` }}
            >
              <span className="grid size-10 shrink-0 place-items-center border-2 border-outline bg-primary text-on-primary" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-pixel text-pixel-xs leading-relaxed text-xp">ACHIEVEMENT UNLOCKED</span>
                <span className="block font-extrabold text-foreground">{ACHIEVEMENTS[id].title}</span>
                <span className="block text-sm text-muted-foreground">{ACHIEVEMENTS[id].description}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-xp">
                <Coins size={15} aria-hidden="true" /> +{ACHIEVEMENTS[id].coins}
              </span>
            </li>
          );
        })}
        {completion.levelAfter > completion.levelBefore && (
          <li className="flex items-center gap-2 border-2 border-outline bg-success-soft p-3 font-bold text-success">
            <ChevronsUp size={18} aria-hidden="true" /> Level up! You reached level {completion.levelAfter}.
          </li>
        )}
        <li className="flex items-center gap-2 p-1 text-sm font-bold text-muted-foreground">
          <Flame size={16} aria-hidden="true" /> Study streak: {completion.streak} {completion.streak === 1 ? "day" : "days"}
        </li>
      </ul>

      <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
        {failed ? (
          <>
            <PixelButton icon={RotateCcw} iconPosition="start" onClick={onRetry}>Try again</PixelButton>
            <PixelLink href="/map" variant="secondary" icon={ArrowRight}>Back to map</PixelLink>
          </>
        ) : (
          <>
            <PixelButton variant="secondary" icon={RotateCcw} iconPosition="start" onClick={onRetry}>Play again</PixelButton>
            <PixelLink href="/map" icon={ArrowRight}>Back to map</PixelLink>
          </>
        )}
      </div>

      <section aria-labelledby="answer-review-title" className="mt-8 border-t-2 border-dashed border-border pt-6">
        <h3 id="answer-review-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">ANSWER REVIEW</h3>
        <ol className="mt-3 flex flex-col">
          {quest.questions.map((question, index) => {
            const right = isAnswerCorrect(question, answers[index] ?? null);
            return (
              <li key={question.id} className="flex gap-3 border-b border-border py-4 last:border-b-0">
                <span
                  className={cx("grid size-7 shrink-0 place-items-center", right ? "bg-success-soft text-success" : "bg-error-soft text-error")}
                  aria-hidden="true"
                >
                  {right ? <Check size={16} strokeWidth={3} /> : <X size={16} strokeWidth={3} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">
                    Q{index + 1} · {question.typeLabel.toUpperCase()} ·{" "}
                    <span className={right ? "text-success" : "text-error"}>{right ? "CORRECT" : "INCORRECT"}</span>
                  </p>
                  <p className="mt-1 font-bold text-foreground">
                    {question.type === "multiple-choice" || question.type === "matching"
                      ? question.prompt
                      : question.type === "form-completion"
                        ? `Booking form — ${question.fieldLabel}`
                        : `${question.before} ______ ${question.after}`.trim()}
                  </p>
                  <dl className="mt-1.5 grid gap-x-3 gap-y-1 text-sm sm:grid-cols-[8rem_1fr]">
                    <dt className="font-bold text-muted-foreground">Your answer</dt>
                    <dd className={cx("wrap-anywhere", right ? "text-success" : "text-error")}>{formatAnswer(question, answers[index] ?? null)}</dd>
                    <dt className="font-bold text-muted-foreground">Correct answer</dt>
                    <dd className="text-foreground">{formatCorrectAnswer(question)}</dd>
                  </dl>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{question.explanation}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="transcript-title" className="mt-6 border-t-2 border-dashed border-border pt-6">
        <h3 id="transcript-title" className="font-pixel text-pixel-sm leading-relaxed text-foreground">TRANSCRIPT</h3>
        <p className="mt-1 text-sm text-muted-foreground">{quest.setting} Listen again while you read to hear where each answer comes from.</p>
        <div className="mt-4">
          <AudioPlayer title="Listen again" src={quest.audioSrc} script={quest.script} speakers={quest.speakers} />
        </div>
        <div className="mt-4 border-2 border-border-strong bg-paper p-4">
          <Transcript script={quest.script} speakers={quest.speakers} />
        </div>
      </section>
    </section>
  );
}
