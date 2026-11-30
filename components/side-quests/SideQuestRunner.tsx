"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { getSideQuest } from "@/data/side-quests";
import { completeSideQuest, type SideCompletion } from "@/lib/side-quest-store";
import { cx } from "@/lib/cx";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { ProgressBar } from "@/components/ui/ProgressBar";

/** Formative side quest: one question at a time, instant feedback (keys are local — not protected content). */
export function SideQuestRunner({ questId }: { questId: string }) {
  const quest = getSideQuest(questId)!;
  const [studying, setStudying] = useState(quest.kind === "vocabulary");
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([]);
  const [done, setDone] = useState<SideCompletion | null>(null);

  const item = quest.items[index];
  const checked = results.length > index;

  function check() {
    if (choice === null) return;
    setResults((r) => [...r, { id: item.id, correct: choice === item.answer }]);
  }
  function next() {
    if (index + 1 < quest.items.length) {
      setIndex(index + 1);
      setChoice(null);
      return;
    }
    const wordIds = Object.fromEntries((quest.vocab ?? []).map((v) => [`${v.id}-q`, v.id]));
    setDone(completeSideQuest(quest.id, results, wordIds));
  }
  function restart() {
    setIndex(0);
    setChoice(null);
    setResults([]);
    setDone(null);
  }

  if (studying && quest.vocab) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Header title={quest.title} />
        <p className="text-base text-foreground-strong">Study the words, then take the quiz.</p>
        <ul className="grid gap-3">
          {quest.vocab.map((v) => (
            <li key={v.id} className="border-3 border-outline bg-surface p-4">
              <p className="text-lg font-extrabold text-foreground">{v.word} <span className="text-sm font-normal text-muted-foreground">{v.partOfSpeech}</span></p>
              <p className="text-foreground-strong">{v.meaning}</p>
              <p className="mt-1 text-sm italic text-foreground-strong">“{v.example}”</p>
              <p className="mt-1 text-sm font-bold text-link">Collocation: {v.collocation}</p>
            </li>
          ))}
        </ul>
        <PixelButton icon={ArrowRight} onClick={() => setStudying(false)} fullWidth>Start the quiz</PixelButton>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Header title={quest.title} />
        <section className="border-3 border-outline bg-surface p-5 shadow-pixel-lg">
          <p className="font-pixel text-pixel-lg text-foreground">{done.percent}%</p>
          <p className="mt-2 text-base text-foreground-strong">
            {done.earnedXP ? `+${done.earnedXP} XP for your first clear!` : done.percent >= 60 ? "Good practice! (XP is given on the first clear only.)" : "Keep practising — you can replay any time."}
          </p>
          {quest.vocab && <p className="mt-1 text-sm text-muted-foreground">Words you missed come back for review tomorrow, then after 3 and 7 days.</p>}
        </section>
        <div className="flex flex-col gap-3 sm:flex-row">
          <PixelLink href="/side-quests" icon={ArrowLeft} iconPosition="start" fullWidth>All side quests</PixelLink>
          <PixelButton variant="secondary" icon={RotateCcw} onClick={restart} fullWidth>Play again</PixelButton>
        </div>
      </div>
    );
  }

  const correct = checked && results[index].correct;
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <Header title={quest.title} />
      <ProgressBar value={index + (checked ? 1 : 0)} max={quest.items.length} label="Side quest progress" />
      {quest.passage && (
        <article className="border-3 border-outline bg-paper p-4">
          <h2 className="text-lg font-extrabold text-foreground">{quest.passage.title}</h2>
          <div className="mt-2 flex flex-col gap-2 text-base leading-relaxed text-foreground-strong">{quest.passage.paragraphs.map((p, i) => <p key={i}>{p}</p>)}</div>
        </article>
      )}
      <fieldset className="border-3 border-outline bg-surface p-4">
        <legend className="sr-only">Question {index + 1}</legend>
        <p className="font-bold text-foreground">{index + 1}. {item.prompt}</p>
        <div className="mt-3 grid gap-2">
          {item.options.map((option, i) => (
            <button
              key={option}
              type="button"
              disabled={checked}
              aria-pressed={choice === i}
              onClick={() => setChoice(i)}
              className={cx(
                "min-h-12 border-2 px-3 py-2 text-left text-base",
                checked && i === item.answer ? "border-outline bg-success-soft font-bold" : checked && i === choice ? "border-outline bg-error-soft" : choice === i ? "border-outline bg-accent-soft font-bold" : "border-border-strong bg-surface hover:bg-sunken",
              )}
            >
              {option}
            </button>
          ))}
        </div>
        {checked && (
          <p role="status" className={cx("mt-3 flex items-start gap-2 border-l-4 border-outline p-3 text-sm", correct ? "bg-success-soft" : "bg-error-soft")}>
            {correct ? <Check size={16} aria-hidden="true" className="mt-0.5 shrink-0" /> : <X size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
            <span><strong>{correct ? "Correct." : "Not quite."}</strong> {item.explain}</span>
          </p>
        )}
      </fieldset>
      {checked ? (
        <PixelButton icon={ArrowRight} onClick={next} fullWidth>{index + 1 < quest.items.length ? "Next" : "Finish"}</PixelButton>
      ) : (
        <PixelButton icon={Check} onClick={check} disabled={choice === null} fullWidth>Check</PixelButton>
      )}
    </div>
  );
}

function Header({ title }: { title: string }) {
  return (
    <div>
      <p className="font-pixel text-pixel-xs text-link">SIDE QUEST</p>
      <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
    </div>
  );
}
