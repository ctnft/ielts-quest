import { ArrowRight, CalendarClock, TriangleRight } from "lucide-react";
import type { GameProfile } from "@/lib/game-store";
import { accuracy, dueItems, weakTopics } from "@/lib/review-engine";
import { PixelLink } from "@/components/ui/PixelButton";
import { SKILL_LABEL } from "@/components/learning/lesson-meta";
import type { Skill } from "@/lib/curriculum-engine";

const dayLabel = (date: string, today: string) => (date <= today ? "Due now" : `Next: ${new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`);

/** Review queue (spaced repetition) and weakest topics. */
export function ReviewPanel({ profile, today }: { profile: GameProfile; today: string }) {
  const due = dueItems(profile.review, today);
  const weak = weakTopics(profile.review);
  const anything = Object.keys(profile.review).length > 0;
  return (
    <section aria-labelledby="review-queue" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
      <h2 id="review-queue" className="flex items-center gap-2 font-pixel text-pixel-sm leading-relaxed text-foreground">
        <CalendarClock size={18} aria-hidden="true" /> REVIEW QUEUE
      </h2>
      <p className="mt-1 text-base text-foreground-strong">
        {due.length
          ? `${due.length} ${due.length === 1 ? "topic is" : "topics are"} ready to review today.`
          : anything
            ? "Nothing due today. You can still practise your weakest topics."
            : "Finish a lesson first — topics you miss will appear here for review."}
      </p>
      {anything && (
        <PixelLink href="/practice/review" className="mt-4" icon={ArrowRight}>
          {due.length ? "Start review" : "Practise weak topics"}
        </PixelLink>
      )}
      {weak.length > 0 && (
        <>
          <h3 className="mt-6 font-pixel text-pixel-xs leading-relaxed text-foreground">WEAKEST TOPICS</h3>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {weak.map((item) => (
              <li key={item.topic} className="border-2 border-border-strong bg-surface p-3">
                <p className="flex items-center gap-1.5 font-bold text-foreground">
                  <TriangleRight size={14} aria-hidden="true" className="text-warning" /> {item.topic}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {SKILL_LABEL[item.skill as Skill] ?? item.skill} · {accuracy(item)}% correct · {item.nextReview ? dayLabel(item.nextReview, today) : "Not scheduled"}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
