"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Check, Eraser, Save, Send } from "lucide-react";
import {
  WRITING_RULES,
  checkWritingDraft,
  submitWritingQuest,
  type WritingQuestId,
  type WritingSubmission,
  type WritingTask,
} from "@/lib/game-store";
import { addHistoryEntry, clearDraft, getDraft, saveDraft, type WritingHistoryEntry } from "@/lib/writing-drafts";
import { PixelButton } from "@/components/ui/PixelButton";
import { WordCounter } from "./WordCounter";
import { WritingTimer } from "./WritingTimer";

const AUTOSAVE_MS = 800;

type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved"; at: string };

export type WritingEditorProps = {
  questId: WritingQuestId;
  task: WritingTask;
  onSubmitted: (result: WritingSubmission, entry: WritingHistoryEntry) => void;
};

const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

/**
 * The writing environment for one task. Must be rendered on the client only (it reads the saved
 * draft for this quest ID on mount). Autosaves after typing; never overwrites another task's draft.
 */
export function WritingEditor({ questId, task, onSubmitted }: WritingEditorProps) {
  const rules = WRITING_RULES[task];
  const [initial] = useState(() => getDraft(questId));
  const [text, setText] = useState(initial?.text ?? "");
  const [elapsedMs, setElapsedMs] = useState(initial?.elapsedMs ?? 0);
  const [running, setRunning] = useState(false);
  const [save, setSave] = useState<SaveState>(initial ? { kind: "saved", at: initial.updatedAt } : { kind: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"clear" | "short" | null>(null);

  const dirty = useRef(false);
  const latest = useRef({ text, elapsedMs });
  const textareaId = useId();
  const counterId = useId();

  useEffect(() => {
    latest.current = { text, elapsedMs };
  }, [text, elapsedMs]);

  const persist = useCallback(() => {
    if (!dirty.current) return;
    dirty.current = false;
    const draft = saveDraft(questId, latest.current.text, latest.current.elapsedMs);
    setSave({ kind: "saved", at: draft.updatedAt });
  }, [questId]);

  // Autosave shortly after the learner stops typing.
  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(persist, AUTOSAVE_MS);
    return () => clearTimeout(timer);
  }, [text, persist]);

  // Timer tick.
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const interval = setInterval(() => {
      const now = Date.now();
      // Compute the delta here: React may run the updater later, after `last` has moved on.
      const delta = now - last;
      last = now;
      setElapsedMs((ms) => ms + delta);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  // Save time spent every 15 s while the timer runs, and everything when leaving the page.
  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      dirty.current = true;
      persist();
    }, 15_000);
    return () => clearInterval(interval);
  }, [running, persist]);

  useEffect(() => {
    const flush = () => persist();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", flush);
      flush();
    };
  }, [persist]);

  function change(value: string) {
    dirty.current = true;
    setText(value);
    setError(null);
    setSave({ kind: "saving" });
  }

  function saveNow() {
    dirty.current = true;
    persist();
  }

  function submit(force = false) {
    const check = checkWritingDraft(text, task);
    if (check.status === "empty") {
      setError("Your answer is empty. Write your response before submitting.");
      return;
    }
    if (check.status === "repetitive") {
      setError("This doesn't look like a real answer — too many repeated words. Write your own response to submit.");
      return;
    }
    if (check.status === "too-short" && !force) {
      setConfirm("short");
      return;
    }
    setRunning(false);
    dirty.current = true;
    persist();
    const result = submitWritingQuest(questId, text);
    if (!result.accepted) {
      setError("This draft could not be submitted. Check that the Writing Kingdom is unlocked and the answer is your own writing.");
      return;
    }
    const entry = addHistoryEntry(questId, {
      submittedAt: new Date().toISOString(),
      words: result.check.words,
      status: result.check.status === "complete" ? "complete" : "too-short",
      text,
      elapsedMs,
    });
    setConfirm(null);
    onSubmitted(result, entry);
  }

  function clearAll() {
    clearDraft(questId);
    dirty.current = false;
    setText("");
    setElapsedMs(0);
    setRunning(false);
    setSave({ kind: "idle" });
    setConfirm(null);
    setError(null);
  }

  const words = checkWritingDraft(text, task).words;

  return (
    <section aria-labelledby={`${textareaId}-label`} className="flex flex-col gap-4 border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
      <WritingTimer
        limitMinutes={rules.minutes}
        elapsedMs={elapsedMs}
        running={running}
        onToggle={() => {
          setRunning((value) => !value);
          dirty.current = true;
          persist();
        }}
        onReset={() => {
          setRunning(false);
          setElapsedMs(0);
          dirty.current = true;
          latest.current = { text, elapsedMs: 0 };
          persist();
        }}
      />

      <div>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <label id={`${textareaId}-label`} htmlFor={textareaId} className="font-pixel text-pixel-sm text-foreground">
            YOUR ANSWER
          </label>
          <span className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground" aria-live="polite">
            {save.kind === "saving" && "Saving…"}
            {save.kind === "saved" && (
              <>
                <Check size={14} aria-hidden="true" className="text-success" /> Saved {timeLabel(save.at)}
              </>
            )}
            {save.kind === "idle" && "Not saved yet"}
          </span>
        </div>
        <textarea
          id={textareaId}
          value={text}
          onChange={(event) => change(event.target.value)}
          onBlur={() => persist()}
          onKeyDown={(event) => {
            if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
              event.preventDefault();
              saveNow();
            }
          }}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="sentences"
          aria-describedby={counterId}
          placeholder="Start writing here…"
          className="mt-2 min-h-[22rem] w-full resize-y border-2 border-outline bg-paper p-4 text-lg leading-relaxed text-foreground placeholder:text-muted-foreground lg:min-h-[28rem]"
        />
        <p className="mt-1 text-sm text-muted-foreground">
          Spell-check is off, as in the real test. Drafts save automatically for this task only (Ctrl+S saves now).
        </p>
      </div>

      <WordCounter id={counterId} text={text} minWords={rules.minWords} />

      {error && (
        <p role="alert" className="border-l-4 border-outline bg-error-soft p-3 font-bold text-error">
          {error}
        </p>
      )}

      {confirm === "short" && (
        <div role="alertdialog" aria-labelledby={`${textareaId}-short`} className="border-l-4 border-outline bg-warning-soft p-3">
          <p id={`${textareaId}-short`} className="font-extrabold text-warning">
            {words} words — below the {rules.minWords}-word minimum.
          </p>
          <p className="mt-1 text-sm text-foreground">
            You can submit it as practice and review it, but it won&apos;t complete the quest or earn XP. In the real test,
            answers under the minimum lose marks.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <PixelButton size="sm" variant="secondary" onClick={() => setConfirm(null)}>Keep writing</PixelButton>
            <PixelButton size="sm" variant="secondary" icon={Send} onClick={() => submit(true)}>Submit as practice</PixelButton>
          </div>
        </div>
      )}

      {confirm === "clear" && (
        <div role="alertdialog" aria-labelledby={`${textareaId}-clear`} className="border-l-4 border-outline bg-error-soft p-3">
          <p id={`${textareaId}-clear`} className="font-extrabold text-error">Clear this draft?</p>
          <p className="mt-1 text-sm text-foreground">
            This deletes the text and timer for this task only. Your submitted history and progress stay.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <PixelButton size="sm" variant="secondary" onClick={() => setConfirm(null)}>Cancel</PixelButton>
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-10 items-center gap-2 border-2 border-outline bg-destructive px-3 font-pixel text-pixel-sm uppercase text-on-destructive shadow-[0_4px_0_var(--color-outline)]"
            >
              <Eraser size={16} aria-hidden="true" /> Clear draft
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-border pt-4">
        <div className="flex flex-wrap gap-2">
          <PixelButton variant="secondary" icon={Save} iconPosition="start" onClick={saveNow}>Save draft</PixelButton>
          <PixelButton variant="secondary" icon={Eraser} iconPosition="start" onClick={() => setConfirm("clear")} disabled={!text && elapsedMs === 0}>
            Clear
          </PixelButton>
        </div>
        <PixelButton icon={Send} onClick={() => submit()}>Submit practice</PixelButton>
      </div>
    </section>
  );
}
