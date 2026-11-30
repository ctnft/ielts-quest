import type { ScriptLine, Speaker } from "@/lib/listening";

/** The audio script. Only rendered after the session or on an explicit review request. */
export function Transcript({ script, speakers }: { script: ScriptLine[]; speakers: Speaker[] }) {
  return (
    <ol className="flex flex-col gap-2.5">
      {script.map((line, index) => {
        const speaker = speakers.find((item) => item.id === line.speaker);
        return (
          <li key={index} className="grid gap-1 sm:grid-cols-[8.5rem_1fr] sm:gap-3">
            <span className="font-bold text-link">
              {speaker?.name ?? line.speaker}
              <span className="block text-sm font-normal text-muted-foreground">{speaker?.role}</span>
            </span>
            <p className="text-base leading-relaxed text-foreground">{line.text}</p>
          </li>
        );
      })}
    </ol>
  );
}
