"use client";

import { useId, type Ref } from "react";
import { cx } from "@/lib/cx";
import { countWords, type CompletionQuestion, type ListeningAnswer, type ListeningQuestion as Question } from "@/lib/listening";

export type ListeningQuestionProps = {
  question: Question;
  index: number;
  total: number;
  answer: ListeningAnswer;
  onChange: (answer: ListeningAnswer) => void;
  /** Receives the question heading so the page can move focus to it on navigation. */
  headingRef?: Ref<HTMLHeadingElement>;
};

const letter = (i: number) => String.fromCharCode(65 + i);

const inputClass =
  "min-h-11 w-full border-2 border-outline bg-surface px-3 text-base font-bold text-foreground " +
  "placeholder:font-normal placeholder:text-muted-foreground";

function CompletionInput({ question, answer, onChange }: { question: CompletionQuestion; answer: ListeningAnswer; onChange: (a: string) => void }) {
  const id = useId();
  const text = typeof answer === "string" ? answer : "";
  const words = countWords(text);
  const over = words > question.wordLimit;
  const limitText =
    question.type === "number-completion"
      ? "Write a time or number."
      : question.wordLimit === 1
        ? "One word only."
        : `No more than ${question.wordLimit} words.`;

  const input = (
    <input
      id={id}
      type="text"
      value={text}
      onChange={(event) => onChange(event.target.value)}
      autoComplete="off"
      autoCapitalize="off"
      spellCheck={false}
      aria-describedby={`${id}-hint`}
      aria-invalid={over || undefined}
      placeholder={question.type === "number-completion" ? "e.g. 9:30" : "Type your answer"}
      className={cx(inputClass, "sm:max-w-64")}
    />
  );

  const hint = (
    <p id={`${id}-hint`} className={cx("mt-2 text-sm", over ? "font-bold text-warning" : "text-muted-foreground")}>
      {limitText} {question.type !== "number-completion" && `Words used: ${words}.`}
      {over && " That is over the limit — in IELTS this answer would be marked wrong."}
    </p>
  );

  if (question.type === "form-completion") {
    return (
      <div className="border-2 border-outline bg-paper">
        <p className="border-b-2 border-outline bg-sunken px-3 py-2 font-pixel text-pixel-xs leading-relaxed text-foreground">
          SEABRIGHT HARBOUR TOURS · BOOKING FORM
        </p>
        <dl className="divide-y divide-dashed divide-border px-3">
          {question.context?.map((row) => (
            <div key={row.label} className="grid grid-cols-[8rem_1fr] gap-3 py-2.5 text-base">
              <dt className="font-bold text-muted-foreground">{row.label}</dt>
              <dd className="text-foreground">{row.value}</dd>
            </div>
          ))}
          <div className="grid gap-2 py-3 sm:grid-cols-[8rem_1fr] sm:items-center sm:gap-3">
            <dt>
              <label htmlFor={id} className="font-bold text-foreground">
                {question.fieldLabel}
              </label>
            </dt>
            <dd>{input}</dd>
          </div>
        </dl>
        <div className="px-3 pb-3">{hint}</div>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="block text-lg leading-relaxed text-foreground">
        {question.before} <span className="font-bold underline decoration-dashed underline-offset-4">______</span>{" "}
        {question.after}
      </label>
      <div className="mt-3">{input}</div>
      {hint}
    </div>
  );
}

/** One listening question, controlled. No correctness is shown while answering. */
export function ListeningQuestion({ question, index, total, answer, onChange, headingRef }: ListeningQuestionProps) {
  const name = useId();

  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">
        Question {index + 1} of {total}: {question.typeLabel}
      </legend>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="border-2 border-outline bg-accent-soft px-2 py-1 font-pixel text-pixel-xs leading-none text-link">
          {question.typeLabel.toUpperCase()}
        </span>
        <span className="font-pixel text-pixel-xs leading-none text-muted-foreground">
          Q{index + 1} / {total}
        </span>
      </div>
      <h3 ref={headingRef} tabIndex={-1} className="mt-4 text-base font-extrabold text-foreground">
        {question.instruction}
      </h3>

      <div className="mt-4">
        {question.type === "multiple-choice" && (
          <>
            <p id={`${name}-prompt`} className="mb-3 text-lg leading-snug text-foreground">
              {question.prompt}
            </p>
            <div role="radiogroup" aria-labelledby={`${name}-prompt`} className="flex flex-col gap-2.5">
              {question.options.map((option, i) => (
                <label
                  key={option}
                  className={cx(
                    "flex min-h-12 cursor-pointer items-center gap-3 border-2 border-b-4 border-border-strong bg-surface p-2.5 text-base font-bold text-foreground",
                    "transition-colors duration-[var(--duration-fast)] hover:border-link hover:bg-accent-soft",
                    "has-checked:border-secondary has-checked:bg-accent-soft",
                    "has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
                  )}
                >
                  <input
                    type="radio"
                    name={name}
                    className="peer sr-only"
                    checked={answer === i}
                    onChange={() => onChange(i)}
                  />
                  <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center bg-sunken font-pixel text-pixel-sm text-foreground peer-checked:bg-secondary peer-checked:text-on-secondary"
                  >
                    {letter(i)}
                  </span>
                  <span>{option}</span>
                  <span className="ml-auto hidden text-sm text-link peer-checked:inline">Selected</span>
                </label>
              ))}
            </div>
          </>
        )}

        {(question.type === "form-completion" || question.type === "number-completion" || question.type === "sentence-completion") && (
          <CompletionInput question={question} answer={answer} onChange={onChange} />
        )}

        {question.type === "matching" && (
          <>
            <p className="text-lg leading-snug text-foreground">{question.prompt}</p>
            <ul className="mt-3 border-2 border-outline bg-paper p-3" aria-label="Options">
              {question.options.map((option, i) => (
                <li key={option} className="flex gap-2 py-1 text-base text-foreground">
                  <span className="font-pixel text-pixel-sm">{letter(i)}</span> {option}
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-col gap-3">
              {question.items.map((item) => {
                const map = answer && typeof answer === "object" ? answer : {};
                const value = map[item.id];
                return (
                  <div key={item.id} className="grid gap-2 sm:grid-cols-[1fr_12rem] sm:items-center">
                    <label htmlFor={`${name}-${item.id}`} className="font-bold text-foreground">
                      {item.label}
                    </label>
                    <select
                      id={`${name}-${item.id}`}
                      value={typeof value === "number" ? String(value) : ""}
                      onChange={(event) => {
                        const next = { ...map };
                        if (event.target.value === "") delete next[item.id];
                        else next[item.id] = Number(event.target.value);
                        onChange(next);
                      }}
                      className={cx(inputClass, "cursor-pointer", typeof value === "number" && "bg-accent-soft")}
                    >
                      <option value="">Choose a letter…</option>
                      {question.options.map((option, i) => (
                        <option key={option} value={i}>
                          {letter(i)} — {option}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </fieldset>
  );
}
