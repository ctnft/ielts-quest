"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3, Headphones, Home, Info, Send, Target, Users, Zap } from "lucide-react";
import { HARBOR_QUEST } from "@/data/listening/harbor-quest";
import {
  LISTENING_QUEST_ID,
  QUESTS,
  completeQuest,
  isQuestCompleted,
  maxQuestXP,
  type QuestCompletion,
} from "@/lib/game-store";
import { isAnswered, scoreListening, type ListeningAnswer } from "@/lib/listening";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { PixelButton } from "@/components/ui/PixelButton";
import { AudioPlayer } from "@/components/listening/AudioPlayer";
import { HarborScene } from "@/components/listening/HarborScene";
import { ListeningProgress } from "@/components/listening/ListeningProgress";
import { ListeningQuestion } from "@/components/listening/ListeningQuestion";
import { ListeningResult } from "@/components/listening/ListeningResult";
import { Transcript } from "@/components/listening/Transcript";

const quest = HARBOR_QUEST;
const QUEST = QUESTS[LISTENING_QUEST_ID];
const emptyAnswers = (): ListeningAnswer[] => quest.questions.map(() => null);

export default function ListeningIslandPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const [answers, setAnswers] = useState<ListeningAnswer[]>(emptyAnswers);
  const [index, setIndex] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const [completion, setCompletion] = useState<QuestCompletion | null>(null);
  const [attempt, setAttempt] = useState(0);

  const questionHeading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const navigated = useRef(false);

  const answered = quest.questions.map((question, i) => isAnswered(question, answers[i]));
  const unanswered = answered.filter((value) => !value).length;
  const practiceMode = ready && !completion && isQuestCompleted(profile, LISTENING_QUEST_ID);
  const isLast = index === quest.questions.length - 1;

  // Move focus to the new question (keyboard and screen-reader users), but not on first load.
  useEffect(() => {
    if (navigated.current) questionHeading.current?.focus();
  }, [index]);

  useEffect(() => {
    if (completion) {
      window.scrollTo({ top: 0, behavior: "auto" });
      resultHeading.current?.focus();
    }
  }, [completion]);

  function goTo(next: number) {
    navigated.current = true;
    setConfirmSubmit(false);
    setIndex(Math.max(0, Math.min(quest.questions.length - 1, next)));
  }

  function setAnswer(value: ListeningAnswer) {
    setAnswers((current) => current.map((item, i) => (i === index ? value : item)));
  }

  function submit(force = false) {
    if (!force && unanswered > 0) {
      setConfirmSubmit(true);
      return;
    }
    const correct = scoreListening(quest.questions, answers);
    // The only place progress changes: once, when the learner submits the whole session.
    setCompletion(completeQuest(LISTENING_QUEST_ID, correct));
    setConfirmSubmit(false);
    setTranscriptOpen(false);
  }

  function retry() {
    setAnswers(emptyAnswers());
    setIndex(0);
    setCompletion(null);
    setConfirmSubmit(false);
    setTranscriptOpen(false);
    setAttempt((n) => n + 1);
    navigated.current = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  return (
    <main className="reading-shell">
      <header className="reading-topbar">
        <Link className="brand" href="/" aria-label="IELTS Quest home">
          <span className="brand-mark"><Headphones size={21} /></span>
          <span className="brand-name">IELTS<span>QUEST</span></span>
        </Link>
        <div className="reading-world-label"><span className="world-dot" /> WORLD 03 · LISTENING ISLAND</div>
        <Link href="/" className="back-dashboard"><Home size={16} /> LEARN</Link>
      </header>

      <div className="reading-container" id="content" tabIndex={-1}>
        <div className="reading-breadcrumb">
          <Link href="/exam-lab"><ArrowLeft size={15} /> Exam Lab</Link>
          <span>/</span><strong>Listening Island</strong>
        </div>

        <section aria-labelledby="listening-title" className="grid overflow-hidden border-3 border-outline bg-accent-soft shadow-pixel-lg md:grid-cols-[1fr_320px]">
          <div className="p-5 sm:p-7">
            <p className="font-pixel text-pixel-xs leading-relaxed text-link">WORLD 03 · THE AUDIO ADVENTURE</p>
            <h1 id="listening-title" className="mt-3 font-pixel text-pixel-lg leading-[1.7] text-foreground">
              THE HARBOUR BOAT TRIP
            </h1>
            <p className="mt-2 max-w-xl text-base font-bold leading-relaxed text-foreground-strong">
              {quest.setting} Listen carefully and catch the details the harbour clerk gives.
            </p>
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-bold text-foreground-strong">
              <li className="flex items-center gap-1.5"><Users size={15} aria-hidden="true" /> 2 speakers</li>
              <li className="flex items-center gap-1.5"><Info size={15} aria-hidden="true" /> {QUEST.questionCount} questions</li>
              <li className="flex items-center gap-1.5"><Clock3 size={15} aria-hidden="true" /> About {QUEST.minutes} minutes</li>
              <li className="flex items-center gap-1.5"><Target size={15} aria-hidden="true" /> Pass with {QUEST.passingScore} / {QUEST.questionCount}</li>
              <li className="flex items-center gap-1.5"><Zap size={15} aria-hidden="true" /> {QUEST.difficulty}</li>
            </ul>
          </div>
          <HarborScene className="h-56 w-full border-t-3 border-outline md:h-full md:border-l-3 md:border-t-0" />
        </section>

        {completion ? (
          <div className="mt-6">
            <ListeningResult
              quest={quest}
              answers={answers}
              completion={completion}
              xp={profile.xp}
              onRetry={retry}
              headingRef={resultHeading}
            />
          </div>
        ) : (
          <>
            <div className="challenge-status">
              <div>
                <span className="section-kicker">YOUR CHALLENGE</span>
                <strong>QUESTION {index + 1} <span>OF {quest.questions.length}</span></strong>
              </div>
              <div className="challenge-xp">
                <Zap size={15} /> {practiceMode ? "PRACTICE · NO XP" : `UP TO ${maxQuestXP(LISTENING_QUEST_ID)} XP`}
              </div>
            </div>

            <div className="mt-4 grid items-start gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="flex flex-col gap-4 lg:sticky lg:top-24">
                <AudioPlayer
                  key={attempt}
                  title="Phone call: booking a boat trip"
                  src={quest.audioSrc}
                  script={quest.script}
                  speakers={quest.speakers}
                  onRequestTranscript={() => setTranscriptOpen(true)}
                />
                {transcriptOpen && (
                  <section aria-labelledby="fallback-transcript" className="border-2 border-outline bg-paper p-4">
                    <h2 id="fallback-transcript" className="font-pixel text-pixel-xs leading-relaxed text-foreground">
                      TRANSCRIPT · READING PRACTICE MODE
                    </h2>
                    <div className="mt-3">
                      <Transcript script={quest.script} speakers={quest.speakers} />
                    </div>
                  </section>
                )}
              </div>

              <section aria-label="Questions" className="border-3 border-outline bg-surface p-4 shadow-pixel-lg sm:p-5">
                <ListeningProgress total={quest.questions.length} current={index} answered={answered} onSelect={goTo} />
                <div className="mt-5 border-t-2 border-dashed border-border pt-5">
                  <ListeningQuestion
                    key={quest.questions[index].id}
                    question={quest.questions[index]}
                    index={index}
                    total={quest.questions.length}
                    answer={answers[index]}
                    onChange={setAnswer}
                    headingRef={questionHeading}
                  />
                </div>

                {confirmSubmit && (
                  <div role="alert" className="mt-5 border-l-4 border-outline bg-warning-soft p-3">
                    <p className="font-extrabold text-warning">
                      {unanswered} {unanswered === 1 ? "question is" : "questions are"} still unanswered.
                    </p>
                    <p className="mt-1 text-sm text-foreground">Unanswered questions score zero. Submit anyway?</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <PixelButton size="sm" variant="secondary" onClick={() => goTo(answered.findIndex((value) => !value))}>
                        Go to first unanswered
                      </PixelButton>
                      <PixelButton size="sm" variant="secondary" icon={Send} onClick={() => submit(true)}>
                        Submit anyway
                      </PixelButton>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-border pt-4">
                  <PixelButton variant="secondary" icon={ArrowLeft} iconPosition="start" onClick={() => goTo(index - 1)} disabled={index === 0}>
                    Previous
                  </PixelButton>
                  {isLast ? (
                    <PixelButton icon={Send} onClick={() => submit()}>
                      Submit answers
                    </PixelButton>
                  ) : (
                    <PixelButton variant="secondary" icon={ArrowRight} onClick={() => goTo(index + 1)}>
                      Next question
                    </PixelButton>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted-foreground">
                  You can move between questions and change answers until you submit. Explanations and the transcript
                  appear after you submit.
                </p>
              </section>
            </div>
          </>
        )}

        <footer className="game-footer">
          <span>IELTS QUEST <span className="footer-dot">◆</span> LISTENING ISLAND</span>
          <span>YOUR PROGRESS SAVES LOCALLY</span>
        </footer>
      </div>
    </main>
  );
}
