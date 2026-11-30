"use client";

import { useState, useTransition } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, Headphones, Library, Volume2 } from "lucide-react";
import { submitPlacement } from "@/app/actions/assessment";
import { CEFR_LEVELS, type CefrLevel, type PublicForm } from "@/lib/assessment/schema";
import { savePlacement } from "@/lib/cefr-actions";
import { canSpeak, speak } from "@/lib/speech";
import { cx } from "@/lib/cx";
import { PixelButton, PixelLink } from "@/components/ui/PixelButton";
import { ProgressBar } from "@/components/ui/ProgressBar";

type Step = "type" | "self" | "reading" | "listening" | "result";

const SELF_RATING: Record<CefrLevel, string> = {
  A1: "I know basic words and simple phrases.",
  A2: "I can handle everyday topics: shopping, directions, my routine.",
  B1: "I can follow the main points of clear texts and talk about familiar topics.",
  B2: "I can understand most articles and discuss many topics with some fluency.",
  C1: "I can read complex texts and express ideas flexibly and precisely.",
};

type Answers = Record<string, number>;

/**
 * CEFR onboarding: test type → self-rating → short Reading and Listening diagnostics.
 * The diagnostic items come without keys and are scored by the `submitPlacement` Server Action.
 */
export function PlacementFlow({ reading, listening }: { reading: PublicForm; listening: PublicForm }) {
  const [step, setStep] = useState<Step>("type");
  const [testType, setTestType] = useState<"academic" | "general" | null>(null);
  const [selfRated, setSelfRated] = useState<CefrLevel | null>(null);
  const [readingAnswers, setReadingAnswers] = useState<Answers>({});
  const [listeningAnswers, setListeningAnswers] = useState<Answers>({});
  const [outcome, setOutcome] = useState<{ reading: { level: CefrLevel; score: number; total: number }; listening: { level: CefrLevel; score: number; total: number } } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const steps: Step[] = ["type", "self", "reading", "listening", "result"];
  const progress = Math.round((steps.indexOf(step) / (steps.length - 1)) * 100);

  function finish() {
    setError(null);
    startTransition(async () => {
      const response = await submitPlacement(readingAnswers, listeningAnswers);
      if (!response.ok) {
        setError(response.error);
        return;
      }
      savePlacement({ testType: testType!, selfRated: selfRated!, reading: response.reading.level, listening: response.listening.level });
      setOutcome({ reading: response.reading, listening: response.listening });
      setStep("result");
      window.scrollTo({ top: 0 });
    });
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-5">
      <div>
        <p className="font-pixel text-pixel-xs leading-relaxed text-link">PLACEMENT · CEFR A1–C1</p>
        <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-foreground"><Compass aria-hidden="true" /> Find your starting world</h1>
        <div className="mt-3"><ProgressBar value={progress} label="Placement progress" /></div>
      </div>

      {step === "type" && (
        <Panel title="Which IELTS test are you preparing for?">
          <div className="grid gap-3 sm:grid-cols-2">
            {([
              ["academic", "IELTS Academic", "For university study. Reading uses academic-style texts; Writing Task 1 describes data."],
              ["general", "IELTS General Training", "For work or migration. Everyday and workplace texts; Writing Task 1 is a letter."],
            ] as const).map(([value, title, text]) => (
              <Choice key={value} selected={testType === value} onClick={() => setTestType(value)} title={title} text={text} />
            ))}
          </div>
          <PixelButton disabled={!testType} onClick={() => setStep("self")} icon={ArrowRight} fullWidth>Next</PixelButton>
        </Panel>
      )}

      {step === "self" && (
        <Panel title="How would you describe your English now?">
          <div className="grid gap-2">
            {CEFR_LEVELS.map((level) => (
              <Choice key={level} selected={selfRated === level} onClick={() => setSelfRated(level)} title={level} text={SELF_RATING[level]} />
            ))}
          </div>
          <p className="text-sm text-muted-foreground">Your self-rating is only a starting point for Writing and Speaking. Reading and Listening are measured next.</p>
          <Nav onBack={() => setStep("type")} onNext={() => setStep("reading")} disabled={!selfRated} />
        </Panel>
      )}

      {step === "reading" && (
        <Panel title="Reading · short texts" icon={<Library aria-hidden="true" />}>
          <p className="text-sm text-foreground-strong">{reading.items.length} questions, from easy to hard. It&apos;s fine to skip a question you can&apos;t answer.</p>
          <ol className="flex flex-col gap-5">
            {reading.items.map((item, i) => (
              <li key={item.id}>
                <Question number={i + 1} prompt={item.prompt} options={item.options ?? []} value={readingAnswers[item.id]} onChange={(v) => setReadingAnswers((a) => ({ ...a, [item.id]: v }))} name={item.id} />
              </li>
            ))}
          </ol>
          <Nav onBack={() => setStep("self")} onNext={() => setStep("listening")} />
        </Panel>
      )}

      {step === "listening" && (
        <Panel title="Listening · short recordings" icon={<Headphones aria-hidden="true" />}>
          <p className="text-sm text-foreground-strong">Play each recording (as many times as you need), then answer. Audio uses your browser&apos;s English voice.</p>
          {!canSpeak() && <p role="alert" className="border-l-4 border-outline bg-warning-soft p-3 text-sm font-bold text-foreground">Your browser has no speech voice, so the recordings can&apos;t play. You can skip this part; Listening will start at A1 and update as you study.</p>}
          <ol className="flex flex-col gap-5">
            {listening.sections.map((section, i) => {
              const item = listening.items.find((it) => it.id === section.itemIds[0])!;
              const script = listening.stimuli.find((s) => s.id === section.stimulusId)?.paragraphs.join(" ") ?? "";
              return (
                <li key={item.id} className="flex flex-col gap-2">
                  <PixelButton variant="secondary" size="sm" icon={Volume2} onClick={() => void speak(script)} disabled={!canSpeak()}>Play recording {i + 1}</PixelButton>
                  <Question number={i + 1} prompt={item.prompt} options={item.options ?? []} value={listeningAnswers[item.id]} onChange={(v) => setListeningAnswers((a) => ({ ...a, [item.id]: v }))} name={item.id} />
                </li>
              );
            })}
          </ol>
          {error && <p role="alert" className="font-bold text-error">{error}</p>}
          <div className="flex flex-col gap-3 sm:flex-row">
            <PixelButton variant="secondary" icon={ArrowLeft} iconPosition="start" onClick={() => setStep("reading")} fullWidth>Back</PixelButton>
            <PixelButton icon={Check} onClick={finish} loading={pending} fullWidth>See my result</PixelButton>
          </div>
        </Panel>
      )}

      {step === "result" && outcome && (
        <Panel title="Your starting estimates">
          <ul className="grid gap-3 sm:grid-cols-2">
            <li className="border-3 border-outline bg-paper p-4"><p className="font-pixel text-pixel-xs text-link">READING</p><p className="mt-1 font-pixel text-pixel-lg text-foreground">{outcome.reading.level}</p><p className="text-sm text-muted-foreground">{outcome.reading.score} / {outcome.reading.total} correct</p></li>
            <li className="border-3 border-outline bg-paper p-4"><p className="font-pixel text-pixel-xs text-link">LISTENING</p><p className="mt-1 font-pixel text-pixel-lg text-foreground">{outcome.listening.level}</p><p className="text-sm text-muted-foreground">{outcome.listening.score} / {outcome.listening.total} correct</p></li>
          </ul>
          <p className="text-base text-foreground-strong">Writing and Speaking start from your self-rating (no higher than your Reading result) until they can be assessed.</p>
          <p className="text-sm text-muted-foreground">This is a short diagnostic with low confidence — an app estimate, not an official CEFR or IELTS result. Bosses and gates will refine it.</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <PixelLink href="/" icon={ArrowRight} fullWidth>Go to my learning path</PixelLink>
            <PixelLink href="/cefr" variant="secondary" fullWidth>CEFR Journey</PixelLink>
          </div>
        </Panel>
      )}
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border-3 border-outline bg-surface p-5 shadow-pixel-lg" aria-label={title}>
      <h2 className="flex items-center gap-2 text-xl font-extrabold text-foreground">{icon}{title}</h2>
      {children}
    </section>
  );
}

function Choice({ selected, onClick, title, text }: { selected: boolean; onClick: () => void; title: string; text: string }) {
  return (
    <button type="button" aria-pressed={selected} onClick={onClick} className={cx("flex min-h-12 flex-col items-start gap-1 border-3 p-3 text-left", selected ? "border-outline bg-accent-soft" : "border-border-strong bg-surface hover:bg-sunken")}>
      <span className="font-extrabold text-foreground">{title}</span>
      <span className="text-sm text-foreground-strong">{text}</span>
    </button>
  );
}

function Nav({ onBack, onNext, disabled }: { onBack: () => void; onNext: () => void; disabled?: boolean }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <PixelButton variant="secondary" icon={ArrowLeft} iconPosition="start" onClick={onBack} fullWidth>Back</PixelButton>
      <PixelButton icon={ArrowRight} onClick={onNext} disabled={disabled} fullWidth>Next</PixelButton>
    </div>
  );
}

function Question({ number, prompt, options, value, onChange, name }: { number: number; prompt: string; options: string[]; value: number | undefined; onChange: (v: number) => void; name: string }) {
  return (
    <fieldset>
      <legend className="whitespace-pre-line font-bold text-foreground">{number}. {prompt}</legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {options.map((option, i) => (
          <label key={option} className={cx("flex min-h-12 cursor-pointer items-center gap-3 border-2 px-3 py-2", value === i ? "border-outline bg-accent-soft font-bold" : "border-border-strong bg-surface hover:bg-sunken")}>
            <input type="radio" name={name} checked={value === i} onChange={() => onChange(i)} className="size-4" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
