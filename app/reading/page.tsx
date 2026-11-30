"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronsUp,
  CircleHelp,
  Clock3,
  Coins,
  Flame,
  Home,
  RotateCcw,
  Sparkles,
  Star,
  Target,
  Trophy,
  X,
  Zap,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  QUESTS,
  READING_QUEST_ID,
  completeQuest,
  getLevel,
  isQuestCompleted,
  maxQuestXP,
  type QuestCompletion,
} from "@/lib/game-store";
import { useGameProfile, useHydrated } from "@/lib/use-game-profile";
import { AnimatedNumber } from "@/components/ui/AnimatedNumber";
import { ACHIEVEMENT_ICONS } from "@/components/game/achievement-icons";

type Question = {
  type: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const questions: Question[] = [
  {
    type: "MULTIPLE CHOICE",
    prompt: "What was one of the main aims of the rooftop garden project?",
    options: [
      "To create a green space and study how plants affect urban heat",
      "To replace the library's existing reading rooms",
      "To produce enough food for the whole neighbourhood",
      "To generate electricity for nearby buildings",
    ],
    answer: 0,
    explanation:
      "The passage says the garden created a shared green space while allowing the team to study whether vegetation could reduce heat.",
  },
  {
    type: "TRUE / FALSE / NOT GIVEN",
    prompt: "The rooftop garden is open to visitors every weekday.",
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    answer: 1,
    explanation:
      "The passage states that the garden is open to the public on Saturdays, not every weekday. The statement is contradicted.",
  },
  {
    type: "MULTIPLE CHOICE",
    prompt: "Why were solar panels not installed?",
    options: [
      "The local council refused to fund them",
      "The library did not receive enough donations",
      "The roof could not support the additional weight",
      "The panels blocked sunlight from the plants",
    ],
    answer: 2,
    explanation:
      "The passage directly explains that the original solar-panel plan was dropped because the roof could not support the extra weight.",
  },
  {
    type: "TRUE / FALSE / NOT GIVEN",
    prompt: "Rainwater collected by the library is used to irrigate the garden.",
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    answer: 0,
    explanation:
      "The passage explicitly says the library uses harvested rainwater for irrigation. The statement agrees with the text.",
  },
  {
    type: "TRUE / FALSE / NOT GIVEN",
    prompt: "The library has confirmed that more seating will be installed next year.",
    options: ["TRUE", "FALSE", "NOT GIVEN"],
    answer: 1,
    explanation:
      "The passage says organisers hope to add seating, but no final decision has been made. Therefore, the claim that it has been confirmed is contradicted.",
  },
];

const passage = [
  "Several years ago, the city library began transforming an unused section of its rooftop into a public garden. The project had two aims: to create a shared green space for local residents and to study whether rooftop vegetation could help reduce urban heat.",
  "Volunteers planted herbs, small shrubs and native flowers in raised beds. During the first summer, researchers recorded temperatures on the garden roof and compared them with readings from a nearby roof without vegetation. On the hottest afternoons, the garden roof was approximately 2.5°C cooler.",
  "The garden is open to the public on Saturdays. School groups can also book guided visits during the week. The project was funded by the local council and donations from residents.",
  "The original plan included installing solar panels. However, the panels were not installed because an engineering assessment found that the roof could not support the additional weight. The library now uses harvested rainwater to irrigate the plants.",
  "Organisers hope to add more seating next year so visitors can spend longer in the garden. However, they have not made a final decision about this proposal.",
];

export default function ReadingQuestPage() {
  const profile = useGameProfile();
  const ready = useHydrated();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [answers, setAnswers] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const [completion, setCompletion] = useState<QuestCompletion | null>(null);
  const earnedXP = completion?.earnedXP ?? 0;
  const firstClear = completion?.firstClear ?? false;
  const { passingScore } = QUESTS[READING_QUEST_ID];
  const outcome = completion?.outcome ?? "not-passed";
  // Quest was already cleared before this session (e.g. a replay).
  const clearedBefore = Boolean(completion) && !firstClear && isQuestCompleted(profile, READING_QUEST_ID);
  // Replays are practice: no XP. Known only after hydration (saved progress).
  const practiceMode = ready && !finished && isQuestCompleted(profile, READING_QUEST_ID);

  const question = questions[questionIndex];
  const correctCount = useMemo(
    () => answers.filter((answer, index) => answer === questions[index].answer).length,
    [answers],
  );

  function submitAnswer() {
    if (selected === null || submitted) return;
    setAnswers((current) => {
      const next = [...current];
      next[questionIndex] = selected;
      return next;
    });
    setSubmitted(true);
  }

  function nextQuestion() {
    if (!submitted) return;

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((current) => current + 1);
      setSelected(null);
      setSubmitted(false);
      return;
    }

    const finalAnswers = [...answers];
    if (selected !== null) finalAnswers[questionIndex] = selected;
    const totalCorrect = finalAnswers.filter(
      (answer, index) => answer === questions[index].answer,
    ).length;

    // The only place progress changes: once, after the last answer is locked in.
    setCompletion(completeQuest(READING_QUEST_ID, totalCorrect));
    setAnswers(finalAnswers);
    setFinished(true);
  }

  function restartPractice() {
    setQuestionIndex(0);
    setSelected(null);
    setSubmitted(false);
    setAnswers([]);
    setFinished(false);
    setCompletion(null);
  }

  const progress = finished ? 100 : ((questionIndex + (submitted ? 1 : 0)) / questions.length) * 100;

  return (
    <main className="reading-shell">
      <header className="reading-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark"><BookOpen size={21} /></span>
          <span className="brand-name">IELTS<span>QUEST</span></span>
        </Link>
        <div className="reading-world-label"><span className="world-dot" /> WORLD 02 · READING FOREST</div>
        <Link href="/" className="back-dashboard"><Home size={16} /> LEARN</Link>
      </header>

      <div className="reading-container" id="content" tabIndex={-1}>
        <div className="reading-breadcrumb">
          <Link href="/exam-lab"><ArrowLeft size={15} /> Exam Lab</Link>
          <span>/</span><strong>Reading Forest</strong>
        </div>

        <section className="reading-hero">
          <div>
            <span className="section-kicker">WORLD 02 · KNOWLEDGE QUEST</span>
            <h1>THE ROOFTOP<br />GARDEN MYSTERY</h1>
            <p>Read the passage carefully, find the clues and prove your reading skills.</p>
            <div className="reading-meta">
              <span><BookOpen size={15} /> 1 passage</span>
              <span><CircleHelp size={15} /> 5 questions</span>
              <span><Clock3 size={15} /> About 8 minutes</span>
              <span><Target size={15} /> Pass with {passingScore} / {questions.length}</span>
            </div>
          </div>
          <div className="reading-hero-art" aria-hidden="true">
            <div className="forest-sun" />
            <div className="tree tree-one" /><div className="tree tree-two" /><div className="tree tree-three" />
            <div className="forest-ground" />
            <div className="treasure-chest">★</div>
          </div>
        </section>

        {!finished ? (
          <>
            <div className="challenge-status">
              <div><span className="section-kicker">YOUR CHALLENGE</span><strong>QUESTION {questionIndex + 1} <span>OF {questions.length}</span></strong></div>
              <div className="challenge-xp"><Zap size={15} /> {practiceMode ? "PRACTICE · NO XP" : `UP TO ${maxQuestXP(READING_QUEST_ID)} XP`}</div>
            </div>
            <div className="reading-progress"><div style={{ width: `${progress}%` }} /></div>

            <div className="reading-game-grid">
              <section className="passage-card">
                <div className="card-heading"><span className="paper-icon"><BookOpen size={18} /></span><div><span className="section-kicker">READING PASSAGE 01</span><h2>The Rooftop Garden Project</h2></div></div>
                <div className="passage-text">
                  {passage.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                </div>
                <div className="passage-note"><Sparkles size={15} /> TIP: Scan for names, dates and details before choosing an answer.</div>
              </section>

              <section className="question-card">
                <div className="question-top"><span className="question-type">{question.type}</span><span className="question-number">Q{questionIndex + 1}</span></div>
                <h2>{question.prompt}</h2>
                <p className="choose-label">SELECT ONE ANSWER</p>
                <div className="answer-list">
                  {question.options.map((option, index) => {
                    const isCorrect = index === question.answer;
                    const isChosen = selected === index;
                    let stateClass = "";
                    if (submitted && isCorrect) stateClass = "correct";
                    else if (submitted && isChosen && !isCorrect) stateClass = "incorrect";
                    else if (isChosen) stateClass = "chosen";

                    return (
                      <button
                        className={`answer-option ${stateClass}`}
                        key={option}
                        onClick={() => !submitted && setSelected(index)}
                        disabled={submitted}
                        type="button"
                      >
                        <span className="answer-letter">{String.fromCharCode(65 + index)}</span>
                        <span>{option}</span>
                        {submitted && isCorrect && <Check size={17} />}
                        {submitted && isChosen && !isCorrect && <X size={17} />}
                      </button>
                    );
                  })}
                </div>

                {submitted && (
                  <div className={`feedback-box ${selected === question.answer ? "good" : "try-again"}`}>
                    <strong>{selected === question.answer ? (practiceMode ? "GREAT WORK!" : "GREAT WORK! +10 XP POTENTIAL") : "NOT QUITE — LEARN THE CLUE"}</strong>
                    <p>{question.explanation}</p>
                  </div>
                )}

                <div className="question-actions">
                  <span className="question-hint"><Sparkles size={14} /> Take your time. Accuracy first!</span>
                  {!submitted ? (
                    <button className="game-button" type="button" onClick={submitAnswer} disabled={selected === null}>LOCK ANSWER <Check size={16} /></button>
                  ) : (
                    <button className="game-button" type="button" onClick={nextQuestion}>{questionIndex === questions.length - 1 ? "FINISH QUEST" : "NEXT QUESTION"} <ArrowRight size={16} /></button>
                  )}
                </div>
              </section>
            </div>
          </>
        ) : (
          <section className="result-card">
            <div className="result-trophy">{outcome === "not-passed" ? <Target size={42} /> : <Trophy size={42} />}</div>
            <span className="section-kicker">{outcome === "perfect" ? "PERFECT READER" : outcome === "passed" ? "QUEST COMPLETED" : "NEED MORE PRACTICE"}</span>
            <h2>{correctCount} / {questions.length} CORRECT</h2>
            <p className="result-message">
              {outcome === "perfect"
                ? "Perfect run! You found every clue in the forest."
                : outcome === "passed"
                  ? "The mystery is solved! Review the explanations and try again to sharpen your skills."
                  : `You need at least ${passingScore} / ${questions.length} correct to clear the Reading Forest. Review the explanations below, then try again.`}
            </p>
            <div className="result-stats">
              <div><span>ACCURACY</span><strong>{Math.round((correctCount / questions.length) * 100)}%</strong></div>
              <div><span>XP EARNED</span><strong><AnimatedNumber value={earnedXP} initialFrom={0} prefix="+" /></strong></div>
              <div><span>PLAYER LEVEL</span><strong>{getLevel(profile.xp)}</strong></div>
            </div>
            <div className="result-reward motion-safe:animate-reward-pop">
              <div className="reward-star">{outcome === "not-passed" ? <RotateCcw size={22} /> : <Star size={22} fill="currentColor" />}</div>
              {outcome === "not-passed" ? (
                <div>
                  <strong>NOT PASSED YET</strong>
                  <p>
                    {clearedBefore
                      ? "The Reading Forest stays cleared. This practice run doesn't award XP."
                      : `No XP this time — XP is awarded the first time you pass with ${passingScore} / ${questions.length} or better. Your best score has been saved.`}
                  </p>
                </div>
              ) : (
                <div><strong>{firstClear ? "FIRST CLEAR REWARD!" : "PRACTICE COMPLETE"}</strong><p>{firstClear ? `You earned ${earnedXP} XP. Your progress has been saved in this browser.` : "You have already collected the first-clear XP for this quest. Replay to practise, but this quest will not award XP again."}</p></div>
              )}
            </div>
            {completion && (
              <ul className="mt-3 flex flex-col gap-2 text-left" aria-label="Quest rewards">
                {completion.newAchievements.map((id, index) => {
                  const Icon = ACHIEVEMENT_ICONS[id];
                  return (
                    <li
                      key={id}
                      className="flex items-center gap-3 border-2 border-outline bg-xp-soft p-3 motion-safe:animate-reward-pop"
                      style={{ animationDelay: `${200 + index * 150}ms` }}
                    >
                      <span className="grid size-10 shrink-0 place-items-center border-2 border-outline bg-primary text-on-primary" aria-hidden="true"><Icon size={20} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-pixel text-pixel-xs leading-relaxed text-xp">ACHIEVEMENT UNLOCKED</span>
                        <span className="block font-extrabold text-foreground">{ACHIEVEMENTS[id].title}</span>
                        <span className="block text-sm text-muted-foreground">{ACHIEVEMENTS[id].description}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-sm font-bold text-xp"><Coins size={15} aria-hidden="true" /> +{ACHIEVEMENTS[id].coins}</span>
                    </li>
                  );
                })}
                {completion.levelAfter > completion.levelBefore && (
                  <li className="flex items-center gap-2 border-2 border-outline bg-success-soft p-3 font-bold text-success motion-safe:animate-reward-pop">
                    <ChevronsUp size={18} aria-hidden="true" /> Level up! You reached level {completion.levelAfter}.
                  </li>
                )}
                <li className="flex items-center gap-2 p-1 text-sm font-bold text-muted-foreground">
                  <Flame size={16} aria-hidden="true" /> Study streak: {completion.streak} {completion.streak === 1 ? "day" : "days"}
                </li>
              </ul>
            )}
            <div className="result-actions">
              {outcome === "not-passed" ? (
                <>
                  <button className="game-button" onClick={restartPractice} type="button"><RotateCcw size={16} /> TRY AGAIN</button>
                  <Link className="secondary-game-button" href="/map">BACK TO MAP <ArrowRight size={16} /></Link>
                </>
              ) : (
                <>
                  <button className="secondary-game-button" onClick={restartPractice} type="button"><RotateCcw size={16} /> PLAY AGAIN</button>
                  <Link className="game-button" href="/map">BACK TO MAP <ArrowRight size={16} /></Link>
                </>
              )}
            </div>
            <div className="answer-review">
              <h3>ANSWER REVIEW</h3>
              {questions.map((item, index) => (
                <div className="review-row" key={index}>
                  <span className={`review-mark ${answers[index] === item.answer ? "right" : "wrong"}`}>{answers[index] === item.answer ? <Check size={15} /> : <X size={15} />}</span>
                  <div><strong>Q{index + 1}. {item.options[item.answer]}</strong><p>{item.explanation}</p></div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="game-footer">
          <span>IELTS QUEST <span className="footer-dot">◆</span> READING FOREST</span>
          <span>YOUR PROGRESS SAVES LOCALLY</span>
        </footer>
      </div>
    </main>
  );
}
