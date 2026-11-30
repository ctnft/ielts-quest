"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CircleCheck,
  Compass,
  Flame,
  Headphones,
  LockKeyhole,
  Map,
  Mic,
  PenLine,
  Shield,
  Star,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";
import {
  ACHIEVEMENT_IDS,
  acknowledgeMapEvent,
  getEffectiveStreak,
  getLevel,
  levelInfo,
  getStreakState,
  isQuestAttempted,
  isWritingUnlocked,
  READING_QUEST_ID,
  type PendingMapEvent,
} from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { READING_MAX_XP, getCurrentWorldId, getWorld } from "@/lib/world-map";
import { AchievementList } from "@/components/game/AchievementList";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { PlayerSprite } from "@/components/world-map/PlayerSprite";
import { WorldHeader } from "@/components/world-map/WorldHeader";
import { WorldMap } from "@/components/world-map/WorldMap";

export default function DashboardPage() {
  const profile = useGameProfile();
  const ready = useHydrated();

  const [celebration, setCelebration] = useState<PendingMapEvent | null>(null);

  // A finished quest not yet celebrated: show pre-reward values until the sprite arrives.
  const pending = ready ? profile.pendingMapEvent : null;
  const shownXP = profile.xp - (pending?.xpGained ?? 0);
  const shownCoins = profile.coins - (pending?.coinsGained ?? 0);

  const level = getLevel(shownXP);
  const currentWorld = getWorld(pending ? pending.from : getCurrentWorldId(profile));
  const streak = ready ? getEffectiveStreak(profile) : 0;
  const streakState = ready ? getStreakState(profile) : "none";
  const achievementCount = ACHIEVEMENT_IDS.filter((id) => profile.achievements[id]).length;

  function handleTravelComplete() {
    if (!pending) return;
    setCelebration(pending);
    acknowledgeMapEvent();
  }

  return (
    <main className="game-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="IELTS Quest home">
          <span className="brand-mark"><Compass size={22} strokeWidth={2.8} /></span>
          <span className="brand-name">IELTS<span>QUEST</span></span>
        </Link>

        <nav className="top-nav" aria-label="Main navigation">
          <Link className="nav-link" href="/">Learn</Link>
          <a className="nav-link active" href="#world-map">Adventure Map</a>
          <a className="nav-link" href="#daily-quest">Daily Quest</a>
          <a className="nav-link" href="#how-to-play">How to Play</a>
        </nav>

        <div className="top-profile">
          <span className="online-dot" />
          <span>PLAYER 01</span>
          <span className="top-level">LV. {level}</span>
        </div>
      </header>

      <div className="dashboard-layout">
        <aside className="side-rail">
          <div className="rail-label">YOUR JOURNEY</div>
          <a className="rail-item selected" href="#world-map"><Map size={18} /> <span>World Map</span></a>
          <a className="rail-item" href="#daily-quest"><Star size={18} /> <span>Quests</span></a>
          <a className="rail-item" href="#player-stats"><Trophy size={18} /> <span>My Progress</span></a>
          <div className="rail-divider" />
          <div className="rail-label">IELTS SKILLS</div>
          <Link className="rail-item" href="/listening"><Headphones size={18} /> <span>Listening</span></Link>
          <Link className="rail-item" href="/reading"><BookOpen size={18} /> <span>Reading</span></Link>
          {ready && isWritingUnlocked(profile) ? (
            <Link className="rail-item" href="/writing"><PenLine size={18} /> <span>Writing</span></Link>
          ) : (
            <a className="rail-item disabled" href="#world-map" aria-disabled="true"><PenLine size={18} /> <span>Writing</span><LockKeyhole size={13} /></a>
          )}
          <a className="rail-item disabled" href="#world-map" aria-disabled="true"><Mic size={18} /> <span>Speaking</span><LockKeyhole size={13} /></a>
          <div className="rail-bottom">
            <div className="mini-mascot"><PlayerSprite className="h-16 w-auto" /></div>
            <strong>Keep exploring!</strong>
            <p>Every question brings you closer to your goal.</p>
          </div>
        </aside>

        <section className="main-content" id="content" tabIndex={-1}>
          <WorldHeader xp={shownXP} coins={shownCoins} currentWorld={currentWorld} ready={ready} />

          <section className="world-section scroll-mt-24" id="world-map" aria-labelledby="world-map-title">
            <div className="section-heading">
              <div><span className="section-kicker">CHOOSE YOUR DESTINATION</span><h2 id="world-map-title">THE ADVENTURE MAP</h2></div>
              <span className="map-coordinates">SELECT A LOCATION</span>
            </div>
            <div className="mt-4">
              <WorldMap
                profile={profile}
                travel={pending}
                onTravelComplete={handleTravelComplete}
                celebration={celebration}
                onDismissCelebration={() => setCelebration(null)}
              />
            </div>
          </section>

          <section className="stats-grid scroll-mt-24" id="player-stats" aria-label="Player statistics">
            <div className="stat-card xp-stat">
              <div className="stat-icon"><Zap size={20} /></div>
              <div><span className="stat-label">TOTAL XP</span><strong>{ready ? <AnimatedNumber value={shownXP} /> : "—"}</strong><small>Experience points</small></div>
            </div>
            <div className="stat-card level-stat">
              <div className="stat-icon"><Shield size={20} /></div>
              <div><span className="stat-label">PLAYER LEVEL</span><strong>{ready ? level : "—"}</strong><small>{levelInfo(shownXP).remaining} XP to next level</small></div>
            </div>
            <div className="stat-card streak-stat">
              <div className="stat-icon"><Flame size={20} /></div>
              <div><span className="stat-label">DAY STREAK</span><strong>{ready ? streak : "—"}</strong><small>{streakState === "studied-today" ? "Studied today" : streakState === "keep-it-alive" ? "Finish a quest today to keep it" : "Finish a quest to start a streak"}</small></div>
            </div>
            <div className="stat-card badge-stat">
              <div className="stat-icon"><Trophy size={20} /></div>
              <div><span className="stat-label">ACHIEVEMENTS</span><strong>{ready ? `${achievementCount}/${ACHIEVEMENT_IDS.length}` : "—"}</strong><small>Badges collected</small></div>
            </div>
          </section>

          <section className="world-section scroll-mt-24" id="achievements" aria-labelledby="achievements-title">
            <div className="section-heading">
              <div><span className="section-kicker">ONE-TIME REWARDS</span><h2 id="achievements-title">ACHIEVEMENTS</h2></div>
              <span className="map-coordinates">EACH UNLOCKS ONCE</span>
            </div>
            <div className="mt-4">
              <AchievementList profile={profile} ready={ready} />
            </div>
          </section>

          <section className="bottom-grid">
            <article className="daily-card scroll-mt-24" id="daily-quest">
              <div className="daily-topline"><span className="section-kicker">TODAY&apos;S MISSION</span><span className="reward-pill"><Zap size={13} /> UP TO {READING_MAX_XP} XP</span></div>
              <div className="daily-content">
                <div className="daily-icon"><BookOpen size={27} /></div>
                <div className="daily-copy">
                  <h3>Enter the Reading Forest</h3>
                  <p>Complete your first reading challenge and collect your adventurer reward.</p>
                  <Link className="pixel-text-link" href="/reading">START READING QUEST <ArrowRight size={15} /></Link>
                </div>
              </div>
              <div className="daily-footer"><span><CircleCheck size={14} /> First clear reward</span><span>{!ready ? "NOT STARTED" : profile.readingCleared ? "COMPLETED" : isQuestAttempted(profile, READING_QUEST_ID) ? "IN PROGRESS" : "NOT STARTED"}</span></div>
            </article>

            <article className="how-card scroll-mt-24" id="how-to-play">
              <span className="section-kicker">HOW TO PLAY</span>
              <h3>Learn. Play. Level Up.</h3>
              <div className="how-step"><span>01</span><p>Choose a world from the adventure map.</p></div>
              <div className="how-step"><span>02</span><p>Complete IELTS challenges and earn XP.</p></div>
              <div className="how-step"><span>03</span><p>Unlock new levels and collect badges.</p></div>
            </article>
          </section>

          <footer className="game-footer">
            <span>IELTS QUEST <span className="footer-dot">◆</span> LEARN THROUGH ADVENTURE</span>
            <span><Volume2 size={14} /> SOUND EFFECTS COMING SOON</span>
          </footer>
        </section>
      </div>
    </main>
  );
}
