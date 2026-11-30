"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { ArrowLeft, Check, Clock3, Flag, RotateCcw, ShieldCheck, Swords, X } from "lucide-react";
import { submitAssessment } from "@/app/actions/assessment";
import type { AssessmentResult, PublicForm, PublicItem } from "@/lib/assessment/schema";
import { saveAssessmentResult } from "@/lib/cefr-actions";
import { cx } from "@/lib/cx";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";

type Answer = number | string | null;
type Phase = "intro" | "running" | "result";

const KIND_LABEL: Record<PublicForm["kind"], string> = {
  "unit-boss": "Main Quest · Unit Boss",
  "skill-mini-boss": "Main Quest · Skill Boss",
  "cefr-gate": "CEFR Gate",
  placement: "Placement",
  checkpoint: "Checkpoint",
};

const LETTERS = "ABCDEFGHIJ";

function formatTime(seconds: number) {
  const s = Math.max(0, seconds);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Plays one protected assessment. The form arrives without answer keys; answers go to the
 * `submitAssessment` Server Action, which scores them on the server.
 */
export function AssessmentRunner({ form, backHref = "/" }: { form: PublicForm; backHref?: string }) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(form.minutes * 60);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const submitted = useRef(false);
  const answersRef = useRef<Record<string, Answer>>({});
  const setAnswer = (id: string, value: Answer) => {
    answersRef.current = { ...answersRef.current, [id]: value };
    setAnswers(answersRef.current);
  };

  const isGate = form.kind === "cefr-gate";
  const itemById = new Map(form.items.map((item) => [item.id, item]));
  const answeredCount = form.items.filter((item) => {
    const a = answers[item.id];
    return typeof a === "number" || (typeof a === "string" && a.trim() !== "");
  }).length;
  const lettered = form.sections.some((section) => section.itemIds.some((id) => itemById.get(id)?.format === "matching-headings"));

  function submit() {
    if (submitted.current) return;
    submitted.current = true;
    setConfirming(false);
    setError(null);
    startTransition(async () => {
      const response = await submitAssessment(form.id, answersRef.current);
      if (!response.ok) {
        submitted.current = false;
        setError(response.error);
        return;
      }
      saveAssessmentResult(response.result);
      setResult(response.result);
      setPhase("result");
      window.scrollTo({ top: 0 });
    });
  }
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  });

  useEffect(() => {
    if (phase !== "running" || endsAt === null) return;
    const tick = () => {
      const left = Math.round((endsAt - Date.now()) / 1000);
      setRemaining(left);
      if (left <= 0) submitRef.current();
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [phase, endsAt]);

  function start() {
    submitted.current = false;
    answersRef.current = {};
    setAnswers({});
    setResult(null);
    setRemaining(form.minutes * 60);
    setEndsAt(Date.now() + form.minutes * 60 * 1000);
    setPhase("running");
  }

  if (phase === "intro") {
    return (
      <section className="mx-auto flex max-w-2xl flex-col gap-5 border-3 border-outline bg-surface p-5 shadow-pixel-lg sm:p-6" aria-labelledby="assess-title">
        <p className="font-pixel text-pixel-xs leading-relaxed text-link">{KIND_LABEL[form.kind].toUpperCase()} · CEFR {form.cefr} · {form.skill.toUpperCase()}</p>
        <h1 id="assess-title" className="flex items-start gap-3 text-2xl font-extrabold leading-snug text-foreground">
          {isGate ? <ShieldCheck className="mt-1 shrink-0" aria-hidden="true" /> : <Swords className="mt-1 shrink-0" aria-hidden="true" />}
          {form.title}
        </h1>
        <ul className="grid gap-2 text-base font-bold text-foreground-strong sm:grid-cols-3">
          <li className="border-2 border-border-strong bg-sunken p-3"><Clock3 size={16} className="mr-1 inline" aria-hidden="true" />{form.minutes} minutes</li>
          <li className="border-2 border-border-strong bg-sunken p-3">{form.items.length} questions</li>
          <li className="border-2 border-border-strong bg-sunken p-3"><Flag size={16} className="mr-1 inline" aria-hidden="true" />Pass: {form.passPercent}%</li>
        </ul>
        <div className="flex flex-col gap-2 border-l-4 border-outline bg-sunken p-3 text-sm text-foreground-strong">
          <p>The timer starts when you begin and the test is submitted automatically when time runs out. Your answers are scored on the server.</p>
          {isGate ? (
            <p>This is a CEFR gate: you will see your score and which questions were right, but not the answers, so the gate stays fair if you retake it. Each retake uses a different form when one is available.</p>
          ) : (
            <p>After submitting you will see every answer with an explanation.</p>
          )}
          <p>The pass mark is a provisional app setting. Results are practice estimates, not official IELTS scores or CEFR certificates. No XP is given: bosses and gates count as evidence of skill.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <PixelButton onClick={start} icon={isGate ? ShieldCheck : Swords} fullWidth>Begin</PixelButton>
          <PixelLink href={backHref} variant="secondary" icon={ArrowLeft} iconPosition="start" fullWidth>Back</PixelLink>
        </div>
      </section>
    );
  }

  if (phase === "result" && result) return <AssessmentResultView form={form} result={result} backHref={backHref} onRetry={start} />;

  const lowTime = remaining <= 60;
  return (
    <div className="flex flex-col gap-4">
      <div className="sticky top-0 z-20 flex items-center justify-between gap-3 border-3 border-outline bg-surface px-4 py-2 shadow-pixel-md">
        <p className="min-w-0 truncate font-extrabold text-foreground">{form.title}</p>
        <p className={cx("flex shrink-0 items-center gap-1 font-pixel text-pixel-sm", lowTime ? "text-error" : "text-foreground")} role="timer" aria-live={lowTime ? "polite" : "off"} aria-label={`Time left ${formatTime(remaining)}`}>
          <Clock3 size={16} aria-hidden="true" /> {formatTime(remaining)}
        </p>
      </div>

      {form.sections.map((section, sIndex) => {
        const stimulus = form.stimuli.find((s) => s.id === section.stimulusId);
        const showStimulus = stimulus && form.sections.findIndex((s) => s.stimulusId === section.stimulusId) === sIndex;
        return (
          <div key={section.heading} className="flex flex-col gap-4">
            {showStimulus && stimulus.kind === "passage" && (
              <article className="border-3 border-outline bg-paper p-4 sm:p-5" aria-labelledby={`${stimulus.id}-title`}>
                <h2 id={`${stimulus.id}-title`} className="text-xl font-extrabold text-foreground">{stimulus.title}</h2>
                <p className="text-sm text-muted-foreground">{stimulus.wordCount} words</p>
                <div className="mt-3 flex flex-col gap-3 text-base leading-relaxed text-foreground-strong">
                  {stimulus.paragraphs.map((p, i) => (
                    <p key={i}>
                      {lettered && <span className="mr-2 font-pixel text-pixel-xs text-link">{LETTERS[i]}</span>}
                      {p}
                    </p>
                  ))}
                </div>
              </article>
            )}
            <section className="border-3 border-outline bg-surface p-4 sm:p-5" aria-label={section.heading}>
              <h2 className="font-pixel text-pixel-xs leading-relaxed text-link">{section.heading.toUpperCase()}</h2>
              <p className="mt-1 text-sm font-bold text-foreground-strong">{itemById.get(section.itemIds[0])?.instructions}</p>
              {itemById.get(section.itemIds[0])?.format === "matching-headings" && (
                <ul className="mt-3 border-2 border-border-strong bg-sunken p-3 text-sm text-foreground-strong">
                  {itemById.get(section.itemIds[0])?.options?.map((o) => <li key={o}>{o}</li>)}
                </ul>
              )}
              <ol className="mt-4 flex flex-col gap-5">
                {section.itemIds.map((id) => {
                  const item = itemById.get(id)!;
                  return (
                    <li key={id}>
                      <ItemInput item={item} number={form.items.indexOf(item) + 1} value={answers[id] ?? null} onChange={(v) => setAnswer(id, v)} />
                    </li>
                  );
                })}
              </ol>
            </section>
          </div>
        );
      })}

      <div className="flex flex-col gap-3 border-3 border-outline bg-surface p-4">
        <p className="font-bold text-foreground-strong">{answeredCount} of {form.items.length} answered</p>
        {error && <p role="alert" className="font-bold text-error">{error} Please try again.</p>}
        {confirming ? (
          <div className="flex flex-col gap-2 sm:flex-row" role="group" aria-label="Confirm submission">
            <p className="text-sm text-foreground-strong sm:flex-1">{form.items.length - answeredCount} question(s) unanswered. Submit anyway?</p>
            <PixelButton onClick={submit} loading={pending}>Submit now</PixelButton>
            <PixelButton variant="secondary" onClick={() => setConfirming(false)}>Keep working</PixelButton>
          </div>
        ) : (
          <PixelButton onClick={() => (answeredCount < form.items.length ? setConfirming(true) : submit())} loading={pending} icon={Check} fullWidth>
            Submit answers
          </PixelButton>
        )}
      </div>
    </div>
  );
}

function ItemInput({ item, number, value, onChange }: { item: PublicItem; number: number; value: Answer; onChange: (v: Answer) => void }) {
  const label = `${number}. ${item.prompt}`;
  if (item.options && item.format !== "matching-headings") {
    return (
      <fieldset>
        <legend className="whitespace-pre-line font-bold text-foreground">{label}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {item.options.map((option, i) => (
            <label key={option} className={cx("flex min-h-12 cursor-pointer items-center gap-3 border-2 px-3 py-2 text-base", value === i ? "border-outline bg-accent-soft font-bold text-foreground" : "border-border-strong bg-surface text-foreground-strong hover:bg-sunken")}>
              <input type="radio" name={item.id} checked={value === i} onChange={() => onChange(i)} className="size-4 accent-[var(--color-primary)]" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  if (item.options) {
    return (
      <label className="flex flex-col gap-1">
        <span className="font-bold text-foreground">{label}</span>
        <select value={value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))} className="min-h-12 border-2 border-outline bg-surface px-3 text-base text-foreground">
          <option value="">Choose a heading…</option>
          {item.options.map((option, i) => <option key={option} value={i}>{option}</option>)}
        </select>
      </label>
    );
  }
  return (
    <label className="flex flex-col gap-1">
      <span className="font-bold text-foreground">{label}</span>
      <input type="text" value={typeof value === "string" ? value : ""} onChange={(e) => onChange(e.target.value)} maxLength={60} autoComplete="off" spellCheck={false} className="min-h-12 border-2 border-outline bg-surface px-3 text-base text-foreground" />
    </label>
  );
}

function AssessmentResultView({ form, result, backHref, onRetry }: { form: PublicForm; result: AssessmentResult; backHref: string; onRetry: () => void }) {
  const isGate = form.kind === "cefr-gate";
  return (
    <section className="mx-auto flex max-w-2xl flex-col gap-5" aria-labelledby="result-title">
      <div className={cx("border-3 border-outline p-5 shadow-pixel-lg", result.passed ? "bg-success-soft" : "bg-surface")}>
        <p className="font-pixel text-pixel-xs leading-relaxed text-link">{KIND_LABEL[form.kind].toUpperCase()} · CEFR {form.cefr}</p>
        <h1 id="result-title" className="mt-1 text-2xl font-extrabold text-foreground">{result.passed ? (isGate ? "Gate passed!" : "Boss defeated!") : "Not passed yet"}</h1>
        <p className="mt-2 font-pixel text-pixel-lg text-foreground">{result.score} / {result.total} · {result.percent}%</p>
        <p className="mt-2 text-base text-foreground-strong">
          Pass mark {result.passPercent}% (provisional). {result.passed
            ? isGate ? "This counts as evidence for your Reading level. Other skills still need their own evidence." : "The next part of the Main Quest is open."
            : "Review the feedback, practise the unit skills, and try again whenever you're ready — there's no penalty."}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">Practice estimate only — not an official IELTS band or CEFR certificate.</p>
      </div>
      <ol className="flex flex-col gap-3" aria-label="Question feedback">
        {result.items.map((item, i) => (
          <li key={item.id} className="border-3 border-outline bg-surface p-4">
            <p className="flex items-center gap-2 font-extrabold text-foreground">
              {item.correct ? <Check size={18} className="text-success" aria-hidden="true" /> : <X size={18} className="text-error" aria-hidden="true" />}
              Question {i + 1} · {item.correct ? "Correct" : "Incorrect"}
            </p>
            <p className="mt-1 text-sm text-foreground-strong">Your answer: {item.given}</p>
            {item.answer && <p className="text-sm font-bold text-foreground">Answer: {item.answer}</p>}
            <p className="mt-1 text-sm text-muted-foreground">{item.explanation}</p>
          </li>
        ))}
      </ol>
      <div className="flex flex-col gap-3 sm:flex-row">
        <PixelLink href={backHref} icon={ArrowLeft} iconPosition="start" fullWidth>Continue</PixelLink>
        {!result.passed && !isGate && <PixelButton variant="secondary" icon={RotateCcw} onClick={onRetry} fullWidth>Try again</PixelButton>}
        {isGate && <Link className="self-center font-bold text-link underline" href="/cefr">CEFR Journey</Link>}
      </div>
    </section>
  );
}
