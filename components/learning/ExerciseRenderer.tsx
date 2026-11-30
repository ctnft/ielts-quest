"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Apple, BookOpen, Bus, Calculator, Carrot, ChefHat, Coffee, Egg, Fish, GraduationCap, Hammer, Hospital,
  Landmark, Laptop, Library, Mic, Moon, Pencil, ShoppingCart, Square, Stethoscope, Turtle, Volume2, type LucideIcon,
} from "lucide-react";
import { cx } from "@/lib/cx";
import { countWords, seededPick, type Answer, type CheckResult, type Exercise, type MatchAnswer } from "@/lib/curriculum-engine";
import { canRecognise, canRecord, canSpeak, listenOnce, speak, stopSpeaking } from "@/lib/speech";

const ICONS: Record<string, LucideIcon> = {
  Apple, BookOpen, Bus, Calculator, Carrot, ChefHat, Coffee, Egg, Fish, GraduationCap, Hammer, Hospital, Landmark, Laptop, Library, Moon, Pencil, ShoppingCart, Stethoscope,
};

export type ExerciseProps = {
  exercise: Exercise;
  answer: Answer;
  setAnswer: (answer: Answer) => void;
  /** Set after Check: the inputs lock and show correct/incorrect states. */
  result: CheckResult | null;
};

const letter = (i: number) => String.fromCharCode(65 + i);

/* ── Audio (synthetic voice) ── */

function AudioButton({ text, label = "Play audio" }: { text: string; label?: string }) {
  const [playing, setPlaying] = useState<"normal" | "slow" | null>(null);
  const [showText, setShowText] = useState(false);
  const available = typeof window !== "undefined" && canSpeak();
  useEffect(() => () => stopSpeaking(), []);
  async function play(rate: "normal" | "slow") {
    setPlaying(rate);
    await speak(text, rate === "slow" ? 0.65 : 0.9);
    setPlaying(null);
  }
  if (!available) {
    return (
      <div className="border-l-4 border-outline bg-sunken p-3 text-sm text-foreground">
        <p className="font-bold">Audio isn&apos;t available in this browser.</p>
        {showText ? <p className="mt-1 text-base">“{text}”</p> : (
          <button type="button" className="mt-1 font-bold text-link underline" onClick={() => setShowText(true)}>Show the text instead</button>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={() => play("normal")}
        className="grid size-20 place-items-center border-3 border-outline bg-secondary text-on-secondary shadow-[0_5px_0_var(--color-outline)] active:translate-y-1 active:shadow-none"
        aria-label={label}
      >
        <Volume2 size={36} aria-hidden="true" className={playing === "normal" ? "motion-safe:animate-pixel-bob" : undefined} />
      </button>
      <button
        type="button"
        onClick={() => play("slow")}
        className="grid size-14 place-items-center border-3 border-outline bg-surface text-foreground shadow-[0_4px_0_var(--color-outline)] active:translate-y-1 active:shadow-none"
        aria-label="Play slowly"
      >
        <Turtle size={26} aria-hidden="true" />
      </button>
      <span className="text-sm text-muted-foreground">Synthetic voice — tap to replay.</span>
    </div>
  );
}

/* ── Choice list ── */

function ChoiceList({ options, answer, setAnswer, result, correctIndex }: { options: string[]; answer: Answer; setAnswer: (a: Answer) => void; result: CheckResult | null; correctIndex: number }) {
  return (
    <div role="radiogroup" aria-label="Answer options" className="flex flex-col gap-2.5">
      {options.map((option, i) => {
        const chosen = answer === i;
        const showCorrect = result && i === correctIndex;
        const showWrong = result && chosen && i !== correctIndex;
        return (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={chosen}
            disabled={Boolean(result)}
            onClick={() => setAnswer(i)}
            className={cx(
              "flex min-h-14 items-center gap-3 border-2 border-b-4 p-3 text-left text-base font-bold text-foreground transition-colors",
              showCorrect ? "border-success bg-success-soft" : showWrong ? "border-error bg-error-soft" : chosen ? "border-secondary bg-accent-soft" : "border-border-strong bg-surface hover:bg-sunken",
            )}
          >
            <span aria-hidden="true" className={cx("grid size-8 shrink-0 place-items-center border-2 font-pixel text-pixel-xs", chosen ? "border-secondary bg-secondary text-on-secondary" : "border-border-strong bg-sunken text-foreground")}>
              {i + 1}
            </span>
            <span className="whitespace-pre-line">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ── Matching ── */

function MatchPairs({ exercise, answer, setAnswer, result }: ExerciseProps & { exercise: Extract<Exercise, { type: "match-pairs" | "read-match" }> }) {
  const lefts = exercise.pairs.map((p) => p[0]);
  const rights = useMemo(() => seededPick(exercise.pairs.map((p) => p[1]), exercise.pairs.length, exercise.id), [exercise]);
  const [matched, setMatched] = useState<string[]>([]);
  const [pick, setPick] = useState<string | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const mistakes = (answer as MatchAnswer | null)?.mistakes ?? 0;

  function choose(right: string) {
    if (!pick || result) return;
    const ok = exercise.pairs.some(([l, r]) => l === pick && r === right);
    if (ok) {
      const next = [...matched, pick];
      setMatched(next);
      setPick(null);
      setAnswer({ done: next.length === exercise.pairs.length, mistakes });
    } else {
      setWrong(right);
      setAnswer({ done: false, mistakes: mistakes + 1 });
      setTimeout(() => setWrong(null), 600);
    }
  }
  const rightMatched = (right: string) => exercise.pairs.some(([l, r]) => r === right && matched.includes(l));
  const tile = "flex min-h-14 items-center justify-center border-2 border-b-4 p-2 text-center text-base font-bold";
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground">Tap a word on the left, then its match on the right. {mistakes > 0 && `Mistakes: ${mistakes}`}</p>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-2.5">
          {lefts.map((left) => (
            <button key={left} type="button" disabled={matched.includes(left) || Boolean(result)} aria-pressed={pick === left} onClick={() => setPick(left)}
              className={cx(tile, matched.includes(left) ? "border-success bg-success-soft text-success" : pick === left ? "border-secondary bg-accent-soft text-foreground" : "border-border-strong bg-surface text-foreground hover:bg-sunken")}>
              {left}
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2.5">
          {rights.map((right) => (
            <button key={right} type="button" disabled={rightMatched(right) || Boolean(result)} onClick={() => choose(right)}
              className={cx(tile, rightMatched(right) ? "border-success bg-success-soft text-success" : wrong === right ? "border-error bg-error-soft text-error motion-safe:animate-marker-bounce" : "border-border-strong bg-surface text-foreground hover:bg-sunken")}>
              {right}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Word bank (ordering / building) ── */

function WordBank({ exercise, answer, setAnswer, result }: ExerciseProps & { exercise: Extract<Exercise, { type: "word-order" | "sentence-building" }> }) {
  const tokens = useMemo(() => {
    const words = exercise.answer.split(" ");
    const all = exercise.type === "sentence-building" ? [...words, ...exercise.distractors] : words;
    return seededPick(all.map((text, i) => ({ text, key: `${i}` })), all.length, exercise.id);
  }, [exercise]);
  const chosen = (Array.isArray(answer) ? answer : []) as string[];
  const [used, setUsed] = useState<string[]>([]);
  const add = (key: string, text: string) => {
    if (result) return;
    setUsed([...used, key]);
    setAnswer([...chosen, text]);
  };
  const remove = (index: number) => {
    if (result) return;
    setUsed(used.filter((_, i) => i !== index));
    setAnswer(chosen.filter((_, i) => i !== index));
  };
  return (
    <div>
      <div className={cx("flex min-h-16 flex-wrap content-start gap-2 border-b-2 border-dashed pb-3", result ? (result.correct ? "border-success" : "border-error") : "border-border-strong")} aria-label="Your sentence" role="group">
        {chosen.length === 0 && <span className="py-2 text-muted-foreground">Tap the words below to build the sentence.</span>}
        {chosen.map((text, i) => (
          <button key={`${used[i]}-${i}`} type="button" onClick={() => remove(i)} className="min-h-11 border-2 border-b-4 border-outline bg-surface px-3 text-base font-bold text-foreground" aria-label={`${text} — remove`}>
            {text}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Word bank">
        {tokens.map(({ text, key }) => (
          <button key={key} type="button" disabled={used.includes(key) || Boolean(result)} onClick={() => add(key, text)}
            className={cx("min-h-11 border-2 border-b-4 px-3 text-base font-bold", used.includes(key) ? "border-border bg-sunken text-transparent" : "border-border-strong bg-surface text-foreground hover:bg-sunken")}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Speaking ── */

function ListenRepeat({ exercise, setAnswer, result }: ExerciseProps & { exercise: Extract<Exercise, { type: "listen-repeat" }> }) {
  const [state, setState] = useState<"idle" | "listening" | "heard">("idle");
  const [heard, setHeard] = useState<string | null>(null);
  const recognition = typeof window !== "undefined" && canRecognise();
  async function record() {
    setState("listening");
    const text = await listenOnce();
    setHeard(text);
    setState("heard");
    if (text) setAnswer({ done: true, transcript: text });
  }
  return (
    <div className="flex flex-col gap-4">
      <AudioButton text={exercise.text} label="Play the sentence" />
      <p className="border-2 border-outline bg-paper p-3 text-lg font-bold text-foreground">“{exercise.text}”</p>
      {!result && (
        <div className="flex flex-wrap gap-2">
          {recognition && (
            <button type="button" onClick={record} disabled={state === "listening"} className="inline-flex min-h-12 items-center gap-2 border-2 border-b-4 border-outline bg-primary px-4 font-bold text-on-primary">
              <Mic size={18} aria-hidden="true" /> {state === "listening" ? "Listening…" : "Speak now"}
            </button>
          )}
          <button type="button" onClick={() => setAnswer({ done: true, selfCheck: true })} className="inline-flex min-h-12 items-center gap-2 border-2 border-b-4 border-border-strong bg-surface px-4 font-bold text-foreground">
            I said it aloud
          </button>
        </div>
      )}
      {state === "heard" && (
        <p className="text-sm text-foreground-strong" aria-live="polite">
          {heard ? <>We heard: “{heard}”</> : "We couldn't hear you. Try again, or tap “I said it aloud”."}
        </p>
      )}
      {!recognition && <p className="text-sm text-muted-foreground">Speech recognition isn&apos;t available here — say the sentence aloud, then tap “I said it aloud”.</p>}
    </div>
  );
}

function SpeakResponse({ exercise, setAnswer, result }: ExerciseProps & { exercise: Extract<Exercise, { type: "speak-response" }> }) {
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const [checks, setChecks] = useState<string[]>([]);
  const recorder = useRef<MediaRecorder | null>(null);
  const supported = typeof window !== "undefined" && canRecord();
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType })));
        setRecording(false);
      };
      recorder.current = rec;
      rec.start();
      setRecording(true);
      setTimeout(() => rec.state === "recording" && rec.stop(), 30_000);
    } catch {
      setRecording(false);
    }
  }
  const toggle = (item: string) => {
    const next = checks.includes(item) ? checks.filter((c) => c !== item) : [...checks, item];
    setChecks(next);
    setAnswer({ done: next.length > 0, selfCheck: true });
  };
  return (
    <div className="flex flex-col gap-4">
      <p className="border-2 border-outline bg-paper p-3 text-lg font-bold text-foreground">{exercise.question}</p>
      {supported && !result && (
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => (recording ? recorder.current?.stop() : start())}
            className={cx("inline-flex min-h-12 items-center gap-2 border-2 border-b-4 border-outline px-4 font-bold", recording ? "bg-error text-on-destructive" : "bg-primary text-on-primary")}>
            {recording ? <><Square size={16} aria-hidden="true" /> Stop</> : <><Mic size={18} aria-hidden="true" /> Record (up to 30 s)</>}
          </button>
          {url && <audio controls src={url} className="h-11 max-w-full" aria-label="Your recording" />}
        </div>
      )}
      {!supported && <p className="text-sm text-muted-foreground">Recording isn&apos;t available here — answer aloud, then check yourself below.</p>}
      <fieldset>
        <legend className="text-sm font-bold text-foreground">After you answer, tick what you did:</legend>
        <ul className="mt-2 flex flex-col gap-2">
          {exercise.checklist.map((item) => (
            <li key={item}>
              <label className={cx("flex min-h-11 cursor-pointer items-center gap-2.5 border-2 p-2 text-base", checks.includes(item) ? "border-success bg-success-soft" : "border-border-strong bg-surface")}>
                <input type="checkbox" checked={checks.includes(item)} disabled={Boolean(result)} onChange={() => toggle(item)} className="size-4 accent-[var(--color-success)]" />
                {item}
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
      <p className="text-sm text-muted-foreground">Speaking is self-checked — recordings stay on your device and are never uploaded.</p>
    </div>
  );
}

/* ── Typed answers ── */

function TextAnswer({ value, onChange, disabled, multiline, label, placeholder }: { value: string; onChange: (v: string) => void; disabled: boolean; multiline?: boolean; label: string; placeholder: string }) {
  const cls = "w-full border-2 border-outline bg-paper p-3 text-lg text-foreground placeholder:text-muted-foreground disabled:opacity-80";
  return multiline ? (
    <textarea aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={4} className={cls} />
  ) : (
    <input aria-label={label} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" spellCheck={false} className={cx(cls, "min-h-12")} />
  );
}

/** Prompt + controls for one exercise. Correctness is shown only after Check. */
export function ExerciseRenderer(props: ExerciseProps) {
  const { exercise, answer, setAnswer, result } = props;
  const text = typeof answer === "string" ? answer : "";

  switch (exercise.type) {
    case "multiple-choice":
      return (<><Prompt>{exercise.prompt}</Prompt><ChoiceList options={exercise.options} answer={answer} setAnswer={setAnswer} result={result} correctIndex={exercise.answer} /></>);
    case "translation":
      return (<><Prompt kicker="What does this mean?">“{exercise.english}”</Prompt><ChoiceList options={exercise.options} answer={answer} setAnswer={setAnswer} result={result} correctIndex={exercise.answer} /></>);
    case "fill-blank":
      return (<><Prompt kicker="Fill in the blank">{exercise.sentence.replace("___", "_____")}</Prompt><ChoiceList options={exercise.options} answer={answer} setAnswer={setAnswer} result={result} correctIndex={exercise.answer} /></>);
    case "listen-choose":
      return (<><Prompt kicker="Listen and choose">{exercise.prompt}</Prompt><div className="mb-5"><AudioButton text={exercise.audio} /></div><ChoiceList options={exercise.options} answer={answer} setAnswer={setAnswer} result={result} correctIndex={exercise.answer} /></>);
    case "reading-comprehension":
      return (
        <>
          <p className="mb-3 whitespace-pre-line border-2 border-outline bg-paper p-4 text-base leading-relaxed text-foreground">{exercise.passage}</p>
          <Prompt>{exercise.question}</Prompt>
          <ChoiceList options={exercise.options} answer={answer} setAnswer={setAnswer} result={result} correctIndex={exercise.answer} />
        </>
      );
    case "image-select":
      return (
        <>
          <Prompt>{exercise.prompt}</Prompt>
          <div role="radiogroup" aria-label="Pictures" className="grid grid-cols-2 gap-3">
            {exercise.options.map((option, i) => {
              const Icon = ICONS[option.icon] ?? BookOpen;
              const chosen = answer === i;
              const correct = result && i === exercise.answer;
              const wrong = result && chosen && i !== exercise.answer;
              return (
                <button key={option.label} type="button" role="radio" aria-checked={chosen} aria-label={`Picture ${letter(i)}: ${option.label}`} disabled={Boolean(result)} onClick={() => setAnswer(i)}
                  className={cx("grid aspect-[4/3] place-items-center border-2 border-b-4", correct ? "border-success bg-success-soft text-success" : wrong ? "border-error bg-error-soft text-error" : chosen ? "border-secondary bg-accent-soft text-link" : "border-border-strong bg-surface text-foreground hover:bg-sunken")}>
                  <Icon size={56} strokeWidth={1.75} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </>
      );
    case "match-pairs":
    case "read-match":
      return (<><Prompt>{exercise.prompt}</Prompt><MatchPairs {...props} exercise={exercise} /></>);
    case "word-order":
    case "sentence-building":
      return (<><Prompt kicker={exercise.type === "word-order" ? "Put the words in order" : "Build the sentence"}>{exercise.prompt}</Prompt><WordBank {...props} exercise={exercise} /></>);
    case "dictation":
      return (
        <>
          <Prompt kicker="Dictation">Type what you hear.</Prompt>
          <div className="mb-4"><AudioButton text={exercise.audio} /></div>
          <TextAnswer label="What you heard" value={text} onChange={setAnswer} disabled={Boolean(result)} placeholder="Type here…" />
        </>
      );
    case "sentence-completion":
      return (
        <>
          <Prompt kicker="Complete the sentence">{exercise.before} _____ {exercise.after}</Prompt>
          <TextAnswer label="Missing word" value={text} onChange={setAnswer} disabled={Boolean(result)} placeholder="Type the missing word…" />
        </>
      );
    case "short-write":
      return (
        <>
          <Prompt kicker="Write">{exercise.prompt}</Prompt>
          <TextAnswer label="Your answer" value={text} onChange={setAnswer} disabled={Boolean(result)} multiline placeholder="Write here…" />
          <p className="mt-2 text-sm text-muted-foreground">{countWords(text)} words · at least {exercise.minWords}</p>
        </>
      );
    case "listen-repeat":
      return (<><Prompt kicker="Listen and repeat">Listen, then say the sentence.</Prompt><ListenRepeat {...props} exercise={exercise} /></>);
    case "speak-response":
      return (<><Prompt kicker="Speak">Answer the question aloud.</Prompt><SpeakResponse {...props} exercise={exercise} /></>);
  }
}

function Prompt({ children, kicker }: { children: React.ReactNode; kicker?: string }) {
  return (
    <div className="mb-5">
      {kicker && <p className="font-pixel text-pixel-xs leading-relaxed text-link">{kicker.toUpperCase()}</p>}
      <h2 className="mt-1 text-xl font-extrabold leading-snug text-foreground sm:text-2xl">{children}</h2>
    </div>
  );
}
