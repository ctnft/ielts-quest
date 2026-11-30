import { Check } from "lucide-react";
import { cx } from "@/lib/cx";
import { ProgressBar } from "@/components/ui/ProgressBar";

export type ListeningProgressProps = {
  total: number;
  current: number;
  answered: boolean[];
  onSelect: (index: number) => void;
};

/** Question navigator (jump to any question) plus how many have been answered. */
export function ListeningProgress({ total, current, answered, onSelect }: ListeningProgressProps) {
  const count = answered.filter(Boolean).length;
  return (
    <div>
      <ProgressBar value={count} max={total} label="Questions answered" valueText={`${count} / ${total} answered`} showLabel size="sm" />
      <nav aria-label="Questions" className="mt-3">
        <ol className="flex flex-wrap gap-2">
          {Array.from({ length: total }, (_, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={i === current ? "step" : undefined}
                aria-label={`Question ${i + 1}${answered[i] ? ", answered" : ", not answered"}`}
                className={cx(
                  "relative grid size-11 place-items-center border-2 border-outline font-pixel text-pixel-sm",
                  i === current ? "bg-primary text-on-primary shadow-[0_3px_0_var(--color-outline)]" : "bg-surface text-foreground",
                )}
              >
                {i + 1}
                {answered[i] && (
                  <span className="absolute -right-1.5 -top-1.5 grid size-4 place-items-center border border-outline bg-success text-on-secondary" aria-hidden="true">
                    <Check size={10} strokeWidth={4} />
                  </span>
                )}
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
