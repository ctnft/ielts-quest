/**
 * Browser speech helpers for lessons: text-to-speech (synthetic voice, not a recording)
 * and speech recognition where the browser supports it. Everything degrades gracefully.
 */

export function canSpeak(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function englishVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("en"));
  return voices.find((v) => /en-gb/i.test(v.lang)) ?? voices[0] ?? null;
}

/** Speaks a sentence. Resolves when finished (or immediately if speech is unavailable). */
export function speak(text: string, rate = 0.9): Promise<"ended" | "unavailable" | "error"> {
  if (!canSpeak()) return Promise.resolve("unavailable");
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = englishVoice();
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang ?? "en-GB";
    utterance.rate = rate;
    utterance.onend = () => resolve("ended");
    utterance.onerror = (event) => resolve(event.error === "interrupted" || event.error === "canceled" ? "ended" : "error");
    synth.speak(utterance);
  });
}

export function stopSpeaking(): void {
  if (canSpeak()) window.speechSynthesis.cancel();
}

type RecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function canRecognise(): boolean {
  return recognitionCtor() !== null;
}

/** Listens once and returns what was heard, or null if nothing/unsupported. */
export function listenOnce(timeoutMs = 8000): Promise<string | null> {
  const Ctor = recognitionCtor();
  if (!Ctor) return Promise.resolve(null);
  return new Promise((resolve) => {
    const recognition = new Ctor();
    let heard: string | null = null;
    recognition.lang = "en-GB";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      heard = event.results[0]?.[0]?.transcript ?? null;
    };
    recognition.onerror = () => resolve(null);
    recognition.onend = () => resolve(heard);
    const timer = setTimeout(() => recognition.stop(), timeoutMs);
    try {
      recognition.start();
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

export function canRecord(): boolean {
  return typeof window !== "undefined" && "MediaRecorder" in window && Boolean(navigator.mediaDevices?.getUserMedia);
}
