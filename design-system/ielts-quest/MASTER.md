# IELTS Quest — Design System Master

> **LOGIC:** When building a page, first check `design-system/ielts-quest/pages/[page-name].md`.
> If that file exists, its rules **override** this Master. Otherwise follow this Master strictly.
> Token values live in [`tokens.css`](./tokens.css). This file explains how to use them.

**Project:** IELTS Quest: an IELTS learning app styled as a 16-bit pixel-art RPG
**Category:** Educational game (Arcade & Retro style, light theme)
**Stack:** Next.js 16 App Router, React 19, Tailwind CSS v4, lucide-react, zustand
**Base:** Generated with UI/UX Pro Max (`--design-system "educational game retro pixel art RPG"`) on 2026-11-26. The generated dark-neon palette and VT323 body font were **replaced** with the app's existing light "paper & sky" palette and Nunito Sans. Long IELTS reading passages need a readable body font and a calm background.

---

## 1. Design Principles

1. **Game shell, study core.** The pixel-art frame (scenes, hard shadows, pixel font, XP) is the motivating wrapper. The learning content (passages, questions, feedback) must read like a well-typeset textbook.
2. **Readable first.** The pixel font is for short labels, headings and numbers only. Never use it for sentences.
3. **Meaning is never color-only.** Correct, incorrect, locked and streak states always pair color with an icon and a text label.
4. **One primary action per screen.** It is the gold button. Everything else is secondary or a text link.
5. **Tactile, not flashy.** Buttons "press down" into their hard shadow. Motion is short and conveys cause → effect (XP gained, level up, answer checked).

---

## 2. Color

Use **semantic tokens only** in components (`--color-*`). Primitives (`--qp-*`) exist only to define semantics. No raw hex in `.tsx` or in component CSS.

| Role | Token | Value | Use | Contrast |
|---|---|---|---|---|
| Background | `--color-background` | `#f2f7f8` | Page | — |
| Surface | `--color-surface` | `#ffffff` | Cards, panels, topbar | — |
| Paper | `--color-surface-paper` | `#fffdf4` | Reading passage, result card | — |
| Text | `--color-foreground` | `#17324d` | Body, headings | 12.15:1 |
| Muted text | `--color-muted-foreground` | `#5b6b7c` | Helper text, meta | 5.06:1 |
| Primary CTA | `--color-primary` / `--color-on-primary` | `#ffd052` / `#17324d` | Main action button | 9.00:1 |
| Secondary | `--color-secondary` / `--color-on-secondary` | `#2377c9` / `#fff` | Selected state, tags | 4.61:1 (≥14px bold) |
| Link | `--color-link` | `#1c6cb1` | Text links, active nav | 5.48:1 |
| XP | `--color-xp` on `--color-xp-soft` | `#8a5a00` / `#fff2c8` | XP pills, rewards | 5.30:1 |
| Progress | `--color-progress` | `#4d9a4b` | Bar fills only (non-text) | 3.48:1 |
| Success | `--color-success` on `--color-success-soft` | `#347b3d` / `#edf8eb` | Correct answer | 4.75:1 |
| Error | `--color-error` on `--color-error-soft` | `#a44e45` / `#fff0ed` | Incorrect answer | 5.04:1 |
| Warning | `--color-warning` on `--color-warning-soft` | `#80601e` / `#fff6e6` | "Try again" | 5.42:1 |
| Destructive | `--color-destructive` | `#b23b30` | Reset progress, delete | 5.90:1 |
| Border | `--color-border` / `--color-border-strong` | `#d9e2e8` / `#cbd9df` | Dividers, card edges | decorative |
| Outline | `--color-outline` | `#17324d` | Pixel frames, hard shadows | — |
| Focus ring | `--color-ring` + `--color-ring-halo` | `#17324d` + `#ffb82e` | Keyboard focus | ink ring ≥3:1 |

**Rules**
- `#4d9a4b` green and `#ffb82e` gold **fail as text or focus colors** (3.48:1 and 1.73:1). Use them only for fills and halos.
- Muted text must be `--color-muted-foreground` or darker. The current `#8796a0`, `#7d8c9a` and similar greys (≈3:1) are **not allowed for text**.
- World theme colors (`--qp-world-*`, dirt, grass) are for illustration fills only.
- Dark mode is out of scope for v1. Because components use semantic tokens, a dark theme only needs layer 2 redefined later.

---

## 3. Typography

| Family | Token | Use |
|---|---|---|
| Press Start 2P | `--font-pixel` | Brand, headings, labels, buttons, numbers (XP, level, score) |
| Nunito Sans (400/600/700/800) | `--font-body` | Everything people read: passages, questions, answers, explanations, helper text |

Fonts are self-hosted via `@fontsource/*` (already installed). Load them once from `app/layout.tsx` or `globals.css` and remove the unused Geist fonts.

**Pixel scale (minimum 10px):**
`--text-pixel-xs` 10 · `-sm` 12 · `-md` 14 · `-lg` 18 · `-xl` 24, with line-height `--leading-pixel` (1.7).

**Body scale (minimum 14px, body 16px):**
`--text-sm` 14 · `--text-base` 16 · `--text-lg` 18 · `--text-xl` 20.

| Content | Font / size | Line-height | Measure |
|---|---|---|---|
| Reading passage | body / 18px (16px on mobile) | 1.75 | max 68ch |
| Question stem | body 700 / 18px | 1.5 | — |
| Answer option | body 600 / 16px | 1.5 | — |
| Explanation / feedback | body / 16px | 1.6 | — |
| Helper / meta | body / 14px | 1.5 | — |
| Kicker / tag | pixel / 10px | 1.7 | short labels only |
| Button | pixel / 12px | 1 | ≤ 3 words |
| Section heading | pixel / 14px | 1.7 | — |
| Page title | pixel / 18–24px | 1.7 | — |

- Never set Press Start 2P below 10px. That includes mobile: wrap or shorten the label instead of shrinking it.
- Use `font-variant-numeric: tabular-nums` (body font) for timers and scores that change.

---

## 4. Spacing, Radius, Borders, Shadows

- **4px grid:** `--space-1` (4) … `--space-16` (64). Card padding is `--space-6` (24) on desktop and `--space-4` (16) on mobile.
- **Radius:** keep it pixel-square. Use `--radius-sm` 4px or `--radius-md` 6px max. No pill shapes, no 12–16px rounding.
- **Borders:** 1px for quiet cards, 2px for pixel frames, 3px for hero frames.
- **Shadows are hard and unblurred:**
  - `--shadow-pixel-sm`: quiet card bottom edge
  - `--shadow-pixel-md`: buttons, world cards
  - `--shadow-pixel-lg`: hero banner, result card
  - `--shadow-pixel-offset`: icon tiles, brand mark
  - Blurred `rgba` shadows are not allowed.

---

## 5. Icons & Imagery

- **Icons:** `lucide-react` only, at `--icon-sm` 16, `--icon-md` 20 or `--icon-lg` 24, with a consistent stroke width (2).
- Decorative icons beside a text label get `aria-hidden="true"`. Icon-only buttons need an `aria-label`.
- **No emoji or text glyphs as icons** (★, ¢, ✓ and similar). Replace them with Lucide `Star`, `Coins` and `Check`.
- Pixel scenes are CSS or SVG with `image-rendering: pixelated`. Raster sprites must be WebP or PNG with explicit `width`/`height` to prevent layout shift (CLS).
- Pure-decoration scene elements (sun, clouds, hills) get `aria-hidden="true"`.

---

## 6. Components

### Button: primary (gold)
- Fill `--color-primary`, text `--color-on-primary`, border `--border-pixel` `--color-outline`, shadow `0 var(--btn-press-depth) 0 var(--color-outline)`.
- Height ≥ `--btn-height` (44px), pixel font 12px, gap 8–10px, icon 16px.
- **Hover:** `translateY(2px)` and shadow 2px. **Active:** `translateY(4px)` and no shadow. Use `--duration-fast` and `--ease-out`.
- **Disabled:** `disabled` attribute, opacity 0.45, `cursor: not-allowed`, no transform.
- **Loading:** keep the width, swap the icon for a spinner, add `aria-busy="true"`.
- One per screen.

### Button: secondary
Same shape, `--color-surface` fill. Text-link variant: `--color-link`, pixel font 10–12px, with an arrow icon.

### Card
`--color-surface`, `--border-thin` `--color-border`, bottom edge `--shadow-pixel-sm`, radius `--radius-md`, padding `--card-padding`. A card is only clickable when the whole card is a single `<Link>`. Hover lifts it with `translateY(-3px)` and a deeper shadow.

### World card (map node)
Scene header (CSS art) + info block. States: `available`, `in-progress`, `completed`, `locked`.
- **Locked:** opacity 0.72, a lock icon **and** a "Locked" label, plus an explanation of how to unlock. It is still focusable if it opens an info dialog.

### Stat tile
Icon tile (soft background + `--shadow-pixel-offset` optional), pixel label 10px, pixel number 18px, body helper text 14px. Use `aria-live="polite"` only on the value when it changes in place.

### XP / progress bar
Track `--color-surface-sunken`, fill `--color-progress` with a striped `repeating-linear-gradient`. Use `role="progressbar"` with `aria-valuenow/min/max` and a visible text value ("320 / 500 XP"). Animate `transform: scaleX()`, not `width`.

### Answer option (multiple choice)
A `<button>` (or radio group), `min-height: var(--answer-min-height)`, letter badge + text + trailing state icon.

| State | Border / fill | Required non-color cue |
|---|---|---|
| default | border / surface | — |
| hover | link / accent-soft | — |
| chosen | secondary / accent-soft | `aria-pressed="true"` or checked radio |
| correct | success / success-soft | `Check` icon + "Correct" text |
| incorrect | error / error-soft | `X` icon + "Incorrect" text |

### Feedback box
4px left border in the feedback color, soft background, pixel title 10px + body 16px explanation. Use `role="status"` (correct) or `role="alert"` (error after submit). Do not move focus into it.

### Reading passage
`--color-surface-paper`, body 18px/1.75, `max-width: var(--measure-passage)`. Paragraphs are numbered or lettered (A, B, C …) as in IELTS. On desktop the passage and the questions sit side by side and each scrolls naturally; avoid nested scroll traps on mobile.

### Topbar & navigation
- Sticky with `--z-sticky` and height `--topbar-height`. Content below must not be hidden (use `scroll-margin-top` on anchors).
- Desktop ≥1024px: sidebar rail (`--sidebar-width`). Below that: topbar + a menu button. Never show the rail and a bottom nav at the same time.
- The active item uses color **and** a left bar/underline, plus `aria-current="page"`.

### Modal / level-up dialog
Use native `<dialog>` or an accessible equivalent: focus trap, Esc and a visible close button. Scrim `rgba(23,50,77,.6)` with no blur. Pixel frame `--border-heavy` + `--shadow-pixel-lg`.

### World Map (`components/world-map/`)
- **Scene:** a 30×17 tile SVG (`viewBox 0 0 960 544`, `shape-rendering: crispEdges`). Terrain comes from `TERRAIN` in `lib/world-map.ts`, and fills come from the `--map-*` tokens. Those tokens are for illustration only, never for text or UI state.
- **Markers:** HTML elements over the SVG (48px, `border-3`, `shadow-pixel-offset`), positioned by tile percentage.
  - Playable worlds are `<Link>`s: clicking opens the quest.
  - Other worlds are `<button aria-pressed>`: clicking shows their details in the quest panel.
- **Status:** always icon + label + color, from the single `STATUS_STYLE` map (`status.ts`). The statuses are Available, In Progress, Completed, Locked, Coming Soon, and Start for the origin.
- **Tooltip:** appears on hover **and** on keyboard focus (`role="tooltip"` + `aria-describedby`). Esc dismisses it.
- **Progress:** derived from the saved profile only (`getWorldStatus`, `getCurrentWorldId`). Clicking never awards XP or changes progress.
- **Path:** legs the player has already travelled are a solid gold trail; the rest are a dotted path. Bridges are drawn automatically wherever a leg crosses water.
- **Small screens:** the map keeps `min-width: 640px` inside its own horizontal scroller, so the page itself never scrolls sideways. On load it scrolls to the player's location, and a "Jump to a location" button row (`md:hidden`) is offered as an alternative.
- **Layout:** the quest panel sits to the right at ≥1280px and below the map otherwise.

### Progression feedback (v0.2.1)
- **Single source of truth:** every rule lives in `lib/game-store.ts`. UI reads progress only through `useGameProfile()`. Never compute XP, coins or streak in a component.
- **Quest finished:** the result card counts XP up from 0 (`AnimatedNumber`), lists each newly unlocked achievement (pops in with `animate-reward-pop`), shows a level-up line when the level changes, and shows the study streak.
- **Back on the map:** the sprite walks the path from its old to its new world (`TravellingSprite`, 4-unit pixel steps, starts once the map is on screen). After that, the reward toast appears and the header XP/coins count up.
  - With reduced motion, the sprite appears at its destination immediately.
  - The toast is a polite live region and never takes focus.
- **Completed worlds** show a check badge on the marker **and** on the name plate.
- **Pass mark:** a quest is cleared at `passingScore` (Reading: 3/5).
  - The result screen states the outcome in words: NEED MORE PRACTICE, QUEST COMPLETED, or PERFECT READER.
  - Attempted-but-not-passed worlds show **In Progress**, and the panel button reads "Try again".
  - Every outcome shows the full answer review.

### Listening quests (`components/listening/`, content in `data/listening/`)
- **Content is separate from UI.** A quest is a `ListeningQuest` object with speakers, a script and typed questions (`lib/listening.ts`). Adding a quest means adding data, not new components.
- **Audio:** a local recording (`audioSrc`) is used when it exists. Otherwise the browser's speech synthesis is used and labelled *"Synthetic voice · browser text-to-speech"*. It is never presented as an official IELTS recording.
- **No transcript while answering.** The player shows only the speaker and progress. The transcript appears after submission, or through the explicit *Read the transcript instead* option when audio is unavailable.
- **Answers:** learners navigate freely and submit once. Completion answers respect the word limit (over the limit is wrong, as in IELTS). Matching scores 1 point only when every item is correct.

### Writing Kingdom (`components/writing/`, content in `data/writing/`)
- **Unlock:** opens when the Reading Forest is cleared; Listening is not required. Each task has its own page at `/writing/[questId]`.
- **Editor:**
  - Nunito 18px on paper, with spell-check off (as in the test).
  - Autosaves 0.8 s after typing stops, and on blur, when the page is hidden, and on leave. Ctrl+S saves.
  - Drafts are stored per quest ID in `ielts-quest-writing-v1`, separate from the game profile.
  - Clearing a draft always asks for confirmation and affects that task only.
- **Timer:** counts down 20 or 40 minutes, then shows over-time as `+mm:ss`. It never submits, locks or clears the draft.
- **Word count:** counts the answer only, never the prompt. Numbers count, and hyphenated or apostrophe words count once.
- **Submitting:**
  - Empty and repetitive drafts are rejected.
  - Answers under the minimum are saved as practice only.
  - The first answer that reaches the minimum completes the task: +30 XP (10 practice + 20 first-clear), once per task.
- **Assessment:** a self-check against the four IELTS criteria, using guiding questions. Never show a band score or imply automatic marking.
- **Charts (Task 1):**
  - Rendered from the exercise data, so the visual and the numbers can never disagree.
  - Series colours `--chart-1…4` in fixed order (palette validated for CVD and contrast).
  - Legend plus direct labels, a native `<title>` tooltip on each mark, and a data-table or text alternative.
  - Planning tips that cite numbers must be checked against the data.

### Learning experience (v0.3)
- **Navigation:**
  - Primary: LEARN (`/`), PRACTICE, QUESTS, PROGRESS, PROFILE. The sidebar is used on desktop, the bottom nav on mobile, and the status bar shows level, XP, streak and coins.
  - Secondary: Adventure Map (`/map`) and Exam Lab (`/exam-lab`).
  - No leaderboards or social features.
- **Learning path:** worlds → levels (units) → winding lesson nodes. Node states:
  - **Completed:** green (`bg-success`) with a check badge.
  - **Current:** gold (`bg-primary`), with the START tag and the player sprite.
  - **Available:** blue (`bg-secondary`), e.g. a claimable chest.
  - **Locked:** grey (`bg-sunken`) with a lock icon.
  - Every node opens a card with title, objective, duration, skills, XP reward and the action.
- **Two progress systems:** the player level comes from total XP (`lib/progression-config.ts`). Lessons unlock only by passing the previous lesson (≥ 60%), never by XP.
- **Lessons:**
  - One exercise per screen. **Check** gives immediate feedback with the answer and an explanation; **Continue** moves on.
  - No hearts or energy, and no XP loss.
  - Stars: 60–79% = 1, 80–99% = 2, 100% = 3. Mistakes go to the review queue (1 → 3 → 7 → 14 days).
- **Rewards:** first pass +10 XP, first-try ≥ 80% +5 XP, unit chest +20 XP, daily quest +10 XP, first review of the day +5 XP. Replays give no XP.
- **Beginner screens** avoid exam pressure: no timers, no word limits above a sentence or two, and no full passages. Full tests live in the Exam Lab.

### CSS naming rule
Legacy classes in `globals.css` are unlayered, so they beat Tailwind utilities. **Never give a legacy class the same name as a Tailwind utility.** For example, the old `.text-link` overrode the `text-link` color utility with a 7px pixel font; it is now `.pixel-text-link`.

---

## 7. Motion

| Token | Value | Use |
|---|---|---|
| `--duration-instant` | 80ms | Press feedback |
| `--duration-fast` | 150ms | Hover, button press |
| `--duration-base` | 250ms | Answer reveal, card lift |
| `--duration-slow` | 400ms | XP bar fill, level-up |
| `--ease-steps` | `steps(4)` | Sprite/blink (pixel feel) |

- Animate `transform`/`opacity` only. Exit animations run at about 65% of the enter duration.
- Limit animation to 1–2 animated elements per view. Correct-answer celebration (coin pop, XP tick) is allowed; idle looping animation on content areas is not.
- `prefers-reduced-motion: reduce` sets all durations to 0 (already in `tokens.css`). Final states must still render.

---

## 8. Layout & Responsive

- **Breakpoints:** 375 (base) · 768 (`md`) · 1024 (`lg`) · 1440 (`xl`). Mobile-first.
- **Containers:** dashboard `--container-max` 1600px; reading `--reading-max` 1240px.
- Use `min-h-dvh`, not `100vh`. No horizontal scroll at 375px.
- Touch targets ≥ `--tap-min` (44px) with ≥8px gap.
- **Reading screen:** 1 column below 1024px (passage first, then questions); 2 columns from 1024px up.

---

## 9. Accessibility (non-negotiable)

- Text contrast ≥4.5:1, non-text UI and focus ≥3:1 (see table in §2).
- **Visible focus everywhere:** `outline: 3px solid var(--color-ring); outline-offset: 2px; box-shadow: 0 0 0 6px var(--color-ring-halo);`
- Provide a skip link to `<main>`. Keep headings sequential (one `h1` per page).
- Quiz answers must be keyboard operable, and state changes must be announced (see Feedback box).
- When the route changes, focus moves to the page `h1` or `<main>`.
- `lang="en"` on `<html>` (IELTS content is English).

---

## 10. Next.js + Tailwind v4 Implementation

**Wiring (to be done when coding starts):**
1. `app/globals.css` imports in this order: `@import "tailwindcss";`, then `@import "../design-system/ielts-quest/tokens.css";` (or a copy in `app/styles/`), then the fontsource imports.
2. Add a PostCSS config with `@tailwindcss/postcss`, or confirm the `@tailwindcss/turbopack` setup per `node_modules/next/dist/docs/`.
3. Expose tokens to Tailwind utilities:

```css
@theme inline {
  --color-background: var(--color-background);
  --color-surface: var(--color-surface);
  --color-paper: var(--color-surface-paper);
  --color-foreground: var(--color-foreground);
  --color-muted-foreground: var(--color-muted-foreground);
  --color-primary: var(--color-primary);
  --color-on-primary: var(--color-on-primary);
  --color-secondary: var(--color-secondary);
  --color-link: var(--color-link);
  --color-xp: var(--color-xp);
  --color-xp-soft: var(--color-xp-soft);
  --color-success: var(--color-success);
  --color-success-soft: var(--color-success-soft);
  --color-error: var(--color-error);
  --color-error-soft: var(--color-error-soft);
  --color-warning: var(--color-warning);
  --color-warning-soft: var(--color-warning-soft);
  --color-border: var(--color-border);
  --color-outline: var(--color-outline);
  --font-pixel: var(--font-pixel);
  --font-body: var(--font-body);
  --shadow-pixel-sm: var(--shadow-pixel-sm);
  --shadow-pixel-md: var(--shadow-pixel-md);
  --shadow-pixel-lg: var(--shadow-pixel-lg);
  --radius-sm: var(--radius-sm);
  --radius-md: var(--radius-md);
}
```

This gives utilities such as `bg-surface`, `text-foreground`, `bg-primary text-on-primary`, `font-pixel`, `shadow-pixel-md` and `border-outline`.

**Structure**
- `app/layout.tsx` holds the fonts, metadata, skip link and shared shell. Route groups such as `app/(game)/` share the topbar and rail layout.
- `components/ui/`: `PixelButton`, `Card`, `ProgressBar`, `Badge`, `Dialog`. These are presentation only; interactivity goes in client components marked `"use client"`.
- `components/game/`: `WorldCard`, `StatTile`, `AnswerOption`, `FeedbackBox`, `PixelHero`.
- Pages stay Server Components. Only interactive leaves (quiz state, zustand store consumers) are client components.
- Variants live in one place per component (a `variant` prop mapped to class strings). No ad-hoc per-page restyling.
- Migrate the existing class-based CSS in `globals.css` to these components gradually. Do not mix both systems for the same component.

---

## 11. Anti-Patterns (Do NOT)

- ❌ Press Start 2P below 10px, or for sentences or paragraphs
- ❌ Grey text lighter than `--color-muted-foreground`
- ❌ Raw hex values in components
- ❌ Blurred or soft shadows, glassmorphism, large rounded corners, gradients on UI chrome
- ❌ Emoji or text glyphs as icons
- ❌ Color-only status (correct/incorrect/locked)
- ❌ Removing focus outlines
- ❌ Animating `width`, `height`, `top` or `left`, or idle looping animation on content
- ❌ More than one gold primary button per screen
- ❌ Fixed `100vh` layouts, or horizontal scroll on mobile

---

## 12. Pre-Delivery Checklist

- [ ] Only semantic tokens / Tailwind theme utilities, no raw hex
- [ ] Pixel font ≥10px; body ≥16px; passage 18px/1.75 within 68ch
- [ ] Text contrast ≥4.5:1, focus/UI ≥3:1
- [ ] Visible focus ring on every interactive element; full keyboard flow through a quiz
- [ ] Status shown by icon + text, not color alone; feedback announced via `role="status"`/`alert`
- [ ] Lucide icons only, decorative ones `aria-hidden`
- [ ] One gold primary CTA per screen; buttons ≥44px with press/disabled/loading states
- [ ] `prefers-reduced-motion` tested
- [ ] Tested at 375, 768, 1024, 1440; no horizontal scroll; sticky topbar hides nothing
- [ ] Images/sprites have dimensions (no CLS)
