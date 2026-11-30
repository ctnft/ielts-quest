"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { ChartNoAxesColumn, Coins, Compass, Dumbbell, FlaskConical, Flame, House, Map, ShieldCheck, Sparkles, Target, UserRound } from "lucide-react";
import { cx } from "@/lib/cx";
import { getEffectiveStreak, levelInfo } from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";

export const PRIMARY_NAV = [
  { href: "/", label: "Learn", icon: House },
  { href: "/practice", label: "Practice", icon: Dumbbell },
  { href: "/quests", label: "Quests", icon: Target },
  { href: "/progress", label: "Progress", icon: ChartNoAxesColumn },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

const EXPLORE_NAV = [
  { href: "/cefr", label: "CEFR Journey", icon: ShieldCheck },
  { href: "/side-quests", label: "Side Quests", icon: Sparkles },
  { href: "/map", label: "Adventure Map", icon: Map },
  { href: "/exam-lab", label: "Exam Lab", icon: FlaskConical },
] as const;

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/** Level, XP, streak and coins. Values appear after hydration (they come from this device). */
export function StatusBar({ compact = false }: { compact?: boolean }) {
  const profile = useGameProfile();
  const ready = useHydrated();
  const info = levelInfo(profile.xp);
  const streak = ready ? getEffectiveStreak(profile) : 0;
  return (
    <div className={cx("flex items-center gap-2 sm:gap-3", compact && "text-sm")}>
      <span className="flex min-w-0 items-center gap-2" title={`${info.remaining} XP to level ${info.level + 1}`}>
        <span className="grid h-8 min-w-10 place-items-center border-2 border-outline bg-secondary px-1.5 font-pixel text-pixel-xs text-on-secondary">
          LV {ready ? info.level : "–"}
        </span>
        <span className="hidden flex-col sm:flex">
          <span className="text-xs font-bold leading-none text-muted-foreground">{ready ? `${info.intoLevel} / ${info.needed} XP` : "— XP"}</span>
          <span className="mt-1 h-2 w-24 overflow-hidden border border-outline bg-sunken" aria-hidden="true">
            <span className="block h-full origin-left bg-primary" style={{ transform: `scaleX(${ready ? info.intoLevel / info.needed : 0})` }} />
          </span>
        </span>
        <span className="sr-only">
          Level {info.level}, {info.intoLevel} of {info.needed} XP towards the next level.
        </span>
      </span>
      <span className="flex items-center gap-1 font-extrabold text-foreground" title="Daily streak">
        <Flame size={18} aria-hidden="true" className={streak > 0 ? "text-[var(--qp-amber-500)]" : "text-muted-foreground"} />
        {ready ? streak : "–"}
        <span className="sr-only"> day streak</span>
      </span>
      <span className="flex items-center gap-1 font-extrabold text-foreground" title="Coins">
        <Coins size={18} aria-hidden="true" className="text-xp" />
        {ready ? profile.coins : "–"}
        <span className="sr-only"> coins</span>
      </span>
    </div>
  );
}

/**
 * App frame for the learning experience: sidebar (desktop), compact top bar and bottom navigation (mobile).
 */
export function AppShell({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="min-h-dvh bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r-3 border-outline bg-surface px-3 py-5 lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-2" aria-label="IELTS Quest — Learn">
          <span className="grid size-10 place-items-center border-2 border-outline bg-primary text-on-primary shadow-pixel-offset">
            <Compass size={22} strokeWidth={2.6} aria-hidden="true" />
          </span>
          <span className="font-pixel text-pixel-sm text-foreground">IELTS<span className="text-link">QUEST</span></span>
        </Link>
        <nav aria-label="Main" className="mt-8 flex flex-col gap-1.5">
          {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex min-h-12 items-center gap-3 border-2 px-3 font-pixel text-pixel-xs uppercase",
                  active ? "border-outline bg-accent-soft text-link shadow-[0_3px_0_var(--color-outline)]" : "border-transparent text-foreground-strong hover:bg-sunken",
                )}
              >
                <Icon size={22} aria-hidden="true" /> {label}
              </Link>
            );
          })}
        </nav>
        <p className="mt-8 px-3 font-pixel text-pixel-xs text-muted-foreground">EXPLORE</p>
        <nav aria-label="Explore" className="mt-2 flex flex-col gap-1">
          {EXPLORE_NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className="flex min-h-11 items-center gap-3 px-3 text-sm font-bold text-foreground-strong hover:bg-sunken aria-[current=page]:text-link"
            >
              <Icon size={18} aria-hidden="true" /> {label}
            </Link>
          ))}
        </nav>
      </aside>

      {/* Top status bar */}
      <header className="sticky top-0 z-20 border-b-3 border-outline bg-surface lg:ml-60">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4">
          <Link href="/" className="flex items-center gap-2 lg:hidden" aria-label="IELTS Quest — Learn">
            <span className="grid size-8 place-items-center border-2 border-outline bg-primary text-on-primary">
              <Compass size={18} strokeWidth={2.6} aria-hidden="true" />
            </span>
          </Link>
          <span className="hidden lg:block" />
          <StatusBar />
        </div>
      </header>

      <div className="lg:ml-60">
        <div className="mx-auto flex max-w-6xl gap-6 px-4 pb-28 pt-5 lg:pb-12" id="content" tabIndex={-1}>
          <main className="min-w-0 flex-1">{children}</main>
          {aside && <div className="hidden w-80 shrink-0 xl:block">{aside}</div>}
        </div>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 border-t-3 border-outline bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {PRIMARY_NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cx("flex min-h-16 flex-col items-center justify-center gap-1 text-xs font-bold", active ? "text-link" : "text-muted-foreground")}
                >
                  <span className={cx("grid size-9 place-items-center border-2", active ? "border-outline bg-accent-soft" : "border-transparent")}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
