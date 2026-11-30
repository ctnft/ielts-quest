import { countWritingWords } from "@/lib/game-store";
import { ProgressBar } from "@/components/ui/ProgressBar";

/** Live word count of the learner's answer only (prompt and instructions are never counted). */
export function WordCounter({ id, text, minWords }: { id: string; text: string; minWords: number }) {
  const words = countWritingWords(text);
  const reached = words >= minWords;
  return (
    <div id={id}>
      <ProgressBar
        value={Math.min(words, minWords)}
        max={minWords}
        tone={reached ? "progress" : "xp"}
        size="sm"
        label="Word count"
        valueText={`${words} / ${minWords} words`}
        showLabel
      />
      <p className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-sm text-muted-foreground">
        <span className={reached ? "font-bold text-success" : undefined}>
          {reached ? "Minimum reached" : `${minWords - words} more ${minWords - words === 1 ? "word" : "words"} to reach the minimum`}
        </span>
        <span className="tabular-nums">{text.length.toLocaleString("en")} characters</span>
      </p>
    </div>
  );
}
