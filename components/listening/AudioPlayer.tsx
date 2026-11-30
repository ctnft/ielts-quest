"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioLines, Headphones, Info, Pause, Play, RotateCcw } from "lucide-react";
import { cx } from "@/lib/cx";
import type { ScriptLine, Speaker } from "@/lib/listening";
import { PixelButton } from "@/components/ui/PixelButton";
import { ProgressBar } from "@/components/ui/ProgressBar";

type Mode = "checking" | "file" | "speech" | "unavailable";
type Status = "idle" | "playing" | "paused" | "ended";

const RATES = [0.75, 1, 1.25] as const;
const LINE_GAP_MS = 280;

const FEMALE_HINT = /female|zira|samantha|susan|hazel|libby|sonia|aria|jenny|karen|moira|tessa|fiona|victoria|serena|natasha|catherine/i;
const MALE_HINT = /\bmale\b|david|daniel|george|ryan|guy|alex|fred|arthur|oliver|james|mark|thomas|william|lee/i;

/** Picks an English voice per speaker, preferring two different voices. */
function pickVoices(speakers: Speaker[]): Map<string, SpeechSynthesisVoice | null> {
  const english = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("en"));
  const chosen = new Map<string, SpeechSynthesisVoice | null>();
  const used = new Set<SpeechSynthesisVoice>();
  for (const speaker of speakers) {
    const hint = speaker.voice.prefer === "female" ? FEMALE_HINT : MALE_HINT;
    const byHint = english.find((voice) => !used.has(voice) && hint.test(voice.name) && !(speaker.voice.prefer === "male" && FEMALE_HINT.test(voice.name)));
    const voice = byHint ?? english.find((v) => !used.has(v)) ?? english[0] ?? null;
    if (voice) used.add(voice);
    chosen.set(speaker.id, voice);
  }
  return chosen;
}

const clock = (seconds: number) => {
  if (!Number.isFinite(seconds)) return "0:00";
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

export type AudioPlayerProps = {
  title: string;
  /** Locally hosted recording (checked at runtime; falls back to speech synthesis if missing). */
  src?: string;
  script: ScriptLine[];
  speakers: Speaker[];
  /** Offered when no audio can play: lets the learner read the transcript instead. */
  onRequestTranscript?: () => void;
};

/**
 * Listening audio with play / pause / resume / restart and speed control.
 * Never renders the script text — only who is speaking and how far along the audio is.
 */
export function AudioPlayer({ title, src, script, speakers, onRequestTranscript }: AudioPlayerProps) {
  const [mode, setMode] = useState<Mode>("checking");
  const [status, setStatus] = useState<Status>("idle");
  const [rate, setRate] = useState<number>(1);
  const [progress, setProgress] = useState(0);
  const [lineIndex, setLineIndex] = useState(0);
  const [speaking, setSpeaking] = useState<string | null>(null);
  const [time, setTime] = useState({ current: 0, duration: 0 });
  const [notice, setNotice] = useState<string | null>(null);
  const [distinctVoices, setDistinctVoices] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const generation = useRef(0);
  const lineRef = useRef(0);
  const rateRef = useRef(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voices = useRef(new Map<string, SpeechSynthesisVoice | null>());

  /* ── Choose the audio source ── */
  useEffect(() => {
    let cancelled = false;
    const speechSupported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    const detect = async (): Promise<Mode> => {
      if (src) {
        try {
          const response = await fetch(src, { method: "HEAD", cache: "no-store" });
          const type = response.headers.get("content-type") ?? "";
          if (response.ok && type.startsWith("audio")) return "file";
        } catch {
          // fall through to speech
        }
      }
      return speechSupported ? "speech" : "unavailable";
    };
    detect().then((next) => {
      if (!cancelled) setMode(next);
    });
    return () => {
      cancelled = true;
    };
  }, [src]);

  /* ── Voices for the speech fallback (they load asynchronously) ── */
  useEffect(() => {
    if (mode !== "speech") return;
    const synth = window.speechSynthesis;
    const update = () => {
      voices.current = pickVoices(speakers);
      const picked = [...voices.current.values()].filter(Boolean);
      setDistinctVoices(new Set(picked).size > 1);
    };
    const first = setTimeout(update, 0);
    synth.addEventListener("voiceschanged", update);
    return () => {
      clearTimeout(first);
      synth.removeEventListener("voiceschanged", update);
    };
  }, [mode, speakers]);

  const stopSpeech = useCallback(() => {
    generation.current += 1;
    if (timer.current) clearTimeout(timer.current);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  // Stop everything when the player goes away (re-armed once the <audio> element exists).
  useEffect(() => {
    const audio = audioRef.current;
    return () => {
      stopSpeech();
      audio?.pause();
    };
  }, [stopSpeech, mode]);

  /* ── Speech synthesis: one utterance per script line ── */
  const speakFrom = useCallback(
    (start: number) => {
      stopSpeech();
      const run = generation.current;
      const synth = window.speechSynthesis;

      const step = (index: number) => {
        if (run !== generation.current) return;
        if (index >= script.length) {
          lineRef.current = 0;
          setLineIndex(script.length);
          setProgress(1);
          setSpeaking(null);
          setStatus("ended");
          return;
        }
        lineRef.current = index;
        setLineIndex(index);
        setProgress(index / script.length);
        const line = script[index];
        const speaker = speakers.find((item) => item.id === line.speaker);
        setSpeaking(line.speaker);

        const utterance = new SpeechSynthesisUtterance(line.text);
        const voice = voices.current.get(line.speaker) ?? null;
        if (voice) utterance.voice = voice;
        utterance.lang = voice?.lang ?? "en-GB";
        utterance.pitch = speaker?.voice.pitch ?? 1;
        utterance.rate = (speaker?.voice.rate ?? 1) * rateRef.current;
        utterance.onend = () => {
          if (run !== generation.current) return;
          timer.current = setTimeout(() => step(index + 1), LINE_GAP_MS);
        };
        utterance.onerror = (event) => {
          if (run !== generation.current || event.error === "interrupted" || event.error === "canceled") return;
          generation.current += 1;
          setSpeaking(null);
          if (event.error === "not-allowed") {
            // Blocked (e.g. no user gesture yet) — not a missing feature; let the learner try again.
            setStatus("paused");
            setNotice("Your browser blocked the audio. Press Resume to try again.");
            return;
          }
          setStatus("idle");
          setMode("unavailable");
          setNotice(`Your browser's speech engine stopped with an error (${event.error}).`);
        };
        synth.speak(utterance);
      };

      setStatus("playing");
      step(start);
    },
    [script, speakers, stopSpeech],
  );

  /* ── Controls ── */
  function playPause() {
    setNotice(null);
    if (mode === "file") {
      const audio = audioRef.current;
      if (!audio) return;
      if (status === "playing") {
        audio.pause();
      } else {
        if (status === "ended") audio.currentTime = 0;
        audio.play().catch(() => setNotice("Playback was blocked by the browser. Press play again."));
      }
      return;
    }
    if (mode !== "speech") return;
    if (status === "playing") {
      // Pause = stop the current line; resume restarts that line (reliable across browsers).
      stopSpeech();
      setStatus("paused");
    } else {
      speakFrom(status === "paused" ? lineRef.current : 0);
    }
  }

  function restart() {
    setNotice(null);
    if (mode === "file") {
      const audio = audioRef.current;
      if (!audio) return;
      audio.currentTime = 0;
      audio.play().catch(() => setNotice("Playback was blocked by the browser. Press play again."));
      return;
    }
    if (mode === "speech") speakFrom(0);
  }

  function changeRate(next: number) {
    rateRef.current = next;
    setRate(next);
    if (mode === "file" && audioRef.current) audioRef.current.playbackRate = next;
    if (mode === "speech" && status === "playing") speakFrom(lineRef.current);
  }

  const playLabel = status === "playing" ? "Pause" : status === "paused" ? "Resume" : status === "ended" ? "Play again" : "Play";
  const PlayIcon = status === "playing" ? Pause : Play;
  const speaker = speakers.find((item) => item.id === speaking);
  const disabled = mode === "checking" || mode === "unavailable";

  return (
    <section aria-labelledby="audio-title" className="border-3 border-outline bg-surface shadow-pixel-lg">
      <header className="flex items-start gap-3 border-b-3 border-outline bg-accent-soft p-4">
        <span className="grid size-11 shrink-0 place-items-center border-2 border-outline bg-primary text-on-primary" aria-hidden="true">
          <Headphones size={22} strokeWidth={2.4} />
        </span>
        <div className="min-w-0">
          <p className="font-pixel text-pixel-xs leading-relaxed text-link">AUDIO</p>
          <h2 id="audio-title" className="text-lg leading-snug text-foreground">{title}</h2>
          <p className="mt-1 inline-flex items-center gap-1.5 border-2 border-outline bg-surface px-2 py-0.5 text-sm font-bold text-foreground">
            <AudioLines size={14} aria-hidden="true" />
            {mode === "file" && "Recorded audio"}
            {mode === "speech" && "Synthetic voice · browser text-to-speech"}
            {mode === "checking" && "Checking audio…"}
            {mode === "unavailable" && "Audio unavailable"}
          </p>
        </div>
      </header>

      <div className="flex flex-col gap-4 p-4">
        {mode === "speech" && (
          <p className="text-sm leading-normal text-muted-foreground">
            This audio is generated by your browser&apos;s speech engine for practice. It is not an official IELTS
            recording, and voices differ between devices.
            {distinctVoices ? " Each speaker has a different voice." : " Speakers are told apart by pitch."}
          </p>
        )}

        {mode === "unavailable" ? (
          <div className="flex gap-3 border-l-4 border-outline bg-sunken p-3" role="note">
            <Info size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-foreground" />
            <div>
              <p className="font-extrabold text-foreground">Audio can&apos;t play in this browser</p>
              <p className="mt-1 text-sm leading-normal text-muted-foreground">
                {notice ?? "No recording was found and this browser has no speech synthesis."} Try another browser
                (Chrome, Edge or Safari), or read the transcript instead — that turns this task into reading practice.
              </p>
              {onRequestTranscript && (
                <PixelButton variant="secondary" size="sm" className="mt-3" onClick={onRequestTranscript}>
                  Read the transcript instead
                </PixelButton>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <PixelButton icon={PlayIcon} iconPosition="start" onClick={playPause} disabled={disabled} aria-label={`${playLabel} audio`}>
                {playLabel}
              </PixelButton>
              <PixelButton variant="secondary" icon={RotateCcw} iconPosition="start" onClick={restart} disabled={disabled || status === "idle"}>
                Restart
              </PixelButton>
            </div>

            <div role="group" aria-label="Playback speed" className="flex flex-wrap items-center gap-2">
              <span className="font-pixel text-pixel-xs leading-relaxed text-muted-foreground">SPEED</span>
              {RATES.map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={rate === value}
                  disabled={disabled}
                  onClick={() => changeRate(value)}
                  className={cx(
                    "min-h-11 min-w-14 border-2 border-outline px-3 text-sm font-bold tabular-nums disabled:opacity-45",
                    rate === value ? "bg-secondary text-on-secondary" : "bg-surface text-foreground",
                  )}
                >
                  {value}×
                </button>
              ))}
            </div>

            <ProgressBar
              value={Math.round(progress * 100)}
              max={100}
              label="Audio progress"
              valueText={
                mode === "file"
                  ? `${clock(time.current)} / ${clock(time.duration)}`
                  : `Line ${Math.min(lineIndex + (status === "ended" ? 0 : 1), script.length)} of ${script.length}`
              }
              showLabel
            />

            <p className="flex min-h-6 items-center gap-2 text-sm font-bold text-foreground" aria-live="polite">
              {status === "playing" && speaker ? (
                <>
                  <AudioLines size={16} aria-hidden="true" className="text-link motion-safe:animate-pixel-bob" />
                  {speaker.name} ({speaker.role}) is speaking
                </>
              ) : status === "playing" ? (
                "Playing…"
              ) : status === "paused" ? (
                "Paused"
              ) : status === "ended" ? (
                "Finished. You can restart the audio as often as you like."
              ) : (
                "Press Play to start the conversation."
              )}
            </p>
            {notice && <p className="text-sm font-bold text-warning">{notice}</p>}
          </>
        )}

        <p className="border-t border-dashed border-border pt-3 text-sm leading-normal text-muted-foreground">
          In the real IELTS test you hear each recording once. Here you can pause and replay while you practise.
        </p>
      </div>

      {mode === "file" && src && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onLoadedMetadata={(event) => setTime({ current: 0, duration: event.currentTarget.duration })}
          onTimeUpdate={(event) => {
            const audio = event.currentTarget;
            setTime({ current: audio.currentTime, duration: audio.duration });
            setProgress(audio.duration ? audio.currentTime / audio.duration : 0);
          }}
          onPlay={() => setStatus("playing")}
          onPause={(event) => {
            if (!event.currentTarget.ended) setStatus("paused");
          }}
          onEnded={() => {
            setStatus("ended");
            setProgress(1);
          }}
          onError={() => {
            setStatus("idle");
            setMode("speechSynthesis" in window ? "speech" : "unavailable");
            setNotice("The recording could not be played, so the synthetic voice is used instead.");
          }}
        />
      )}
    </section>
  );
}
