import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, Feather, Home, LockKeyhole } from "lucide-react";
import { PixelLink } from "@/components/ui/PixelButton";

export type Crumb = { label: string; href?: string };

/** Shared frame for Writing Kingdom pages: the same top bar and container as Reading and Listening. */
export function WritingShell({ crumbs, children }: { crumbs: Crumb[]; children: ReactNode }) {
  return (
    <main className="reading-shell">
      <header className="reading-topbar">
        <Link className="brand" href="/" aria-label="IELTS Quest home">
          <span className="brand-mark"><Feather size={21} /></span>
          <span className="brand-name">IELTS<span>QUEST</span></span>
        </Link>
        <div className="reading-world-label"><span className="world-dot" /> WORLD 04 · WRITING KINGDOM</div>
        <Link href="/" className="back-dashboard"><Home size={16} /> LEARN</Link>
      </header>
      <div className="reading-container" id="content" tabIndex={-1}>
        <nav aria-label="Breadcrumb" className="reading-breadcrumb">
          <Link href="/exam-lab"><ArrowLeft size={15} /> Exam Lab</Link>
          {crumbs.map((crumb) => (
            <span key={crumb.label} className="contents">
              <span aria-hidden="true">/</span>
              {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <strong aria-current="page">{crumb.label}</strong>}
            </span>
          ))}
        </nav>
        {children}
        <footer className="game-footer">
          <span>IELTS QUEST <span className="footer-dot">◆</span> WRITING KINGDOM</span>
          <span>DRAFTS SAVE ON THIS DEVICE</span>
        </footer>
      </div>
    </main>
  );
}

/** Shown when the Reading Forest has not been cleared yet. */
export function WritingLocked() {
  return (
    <section aria-labelledby="writing-locked" className="mt-6 flex flex-col items-center gap-4 border-3 border-outline bg-surface p-6 text-center shadow-pixel-lg sm:p-10">
      <span className="grid size-16 place-items-center border-3 border-outline bg-sunken text-foreground shadow-pixel-offset" aria-hidden="true">
        <LockKeyhole size={30} />
      </span>
      <h1 id="writing-locked" className="font-pixel text-pixel-lg leading-relaxed text-foreground">THE CASTLE GATES ARE CLOSED</h1>
      <p className="max-w-lg text-base leading-relaxed text-muted-foreground">
        The Writing Kingdom opens once you clear the Reading Forest with a score of 3 / 5 or better. Listening Island is
        not required.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <PixelLink href="/reading">Go to Reading Forest</PixelLink>
        <PixelLink href="/map" variant="secondary">Back to map</PixelLink>
      </div>
    </section>
  );
}
