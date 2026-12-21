import React, { useState, useEffect, useRef, useMemo } from "react";
import { LESSONS_DATA, TOTAL_QUESTIONS_COUNT, LessonData, QuestionItem, WrongQuestionRecord } from "./data/lessonsKnowledgeData";
import { LittleScientistAvatar } from "./components/LittleScientistAvatar";
import { WrongQuestionsModal } from "./components/WrongQuestionsModal";
import { soundFX } from "./utils/sound";
import cutePineTreeImg from "./assets/images/cute_pine_tree_1797756223211.jpg";
import cutePottedPlantImg from "./assets/images/cute_potted_plant_1797756224397.jpg";

type GameScreen = "START" | "MAP" | "QUIZ" | "VICTORY";

interface ShuffledQuestion extends QuestionItem {
  shuffledOptions: string[];
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatTimer(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

const STORAGE_KEY_WRONG_QUESTIONS = "SCIENCE_WRONG_QUESTIONS_V1";
const STORAGE_KEY_GAME_PROGRESS = "SCIENCE_GAME_PROGRESS_V2";

export interface SavedGameProgress {
  version: number;
  lastLessonId: number;
  lastQuestionIndex: number;
  currentUnlockedLevel: number;
  clearedLevels: number[];
  answeredQuestionIds: number[];
  score: number;
  elapsedSeconds: number;
  timestamp: number;
}

function loadInitialWrongQuestions(): WrongQuestionRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_WRONG_QUESTIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // storage fallback
  }
  return [];
}

function loadInitialGameProgress(): SavedGameProgress | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_GAME_PROGRESS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.lastLessonId === "number") {
        return parsed;
      }
    }
  } catch {
    // storage fallback
  }
  return null;
}

export function App() {
  const [screen, setScreen] = useState<GameScreen>("START");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [freeUnlockAll, setFreeUnlockAll] = useState<boolean>(true);

  // Wrong Questions Collection State (错题收集本)
  const [wrongQuestions, setWrongQuestions] = useState<WrongQuestionRecord[]>(loadInitialWrongQuestions);
  const [showWrongQuestionsModal, setShowWrongQuestionsModal] = useState<boolean>(false);

  // Load saved progress on boot
  const initialSaved = useMemo(() => loadInitialGameProgress(), []);

  // Progression & Score (restored from save if present)
  const [currentUnlockedLevel, setCurrentUnlockedLevel] = useState<number>(() => {
    return initialSaved?.currentUnlockedLevel ? Math.min(Math.max(initialSaved.currentUnlockedLevel, 1), 24) : 1;
  });
  const [clearedLevels, setClearedLevels] = useState<number[]>(() => initialSaved?.clearedLevels ?? []);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState<number[]>(() => initialSaved?.answeredQuestionIds ?? []);
  const [score, setScore] = useState<number>(() => initialSaved?.score ?? 0);

  // Timer
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => initialSaved?.elapsedSeconds ?? 0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  // Saved Checkpoint Position (上次做到哪一关哪一道题)
  const [savedPosition, setSavedPosition] = useState<{
    lessonId: number;
    qIndex: number;
    timestamp: number;
  } | null>(() => {
    if (initialSaved) {
      return {
        lessonId: Math.min(Math.max(initialSaved.lastLessonId, 1), 24),
        qIndex: Math.max(initialSaved.lastQuestionIndex, 0),
        timestamp: initialSaved.timestamp || Date.now(),
      };
    }
    return null;
  });

  // Active Quiz Level state (initialized to saved lesson or lesson 1)
  const [activeLesson, setActiveLesson] = useState<LessonData>(() => {
    if (initialSaved?.lastLessonId) {
      const found = LESSONS_DATA.find((l) => l.id === initialSaved.lastLessonId);
      if (found) return found;
    }
    return LESSONS_DATA[0];
  });
  const [levelQuestions, setLevelQuestions] = useState<ShuffledQuestion[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState<number>(() => {
    return initialSaved ? Math.max(initialSaved.lastQuestionIndex, 0) : 0;
  });
  const [isRetryAttempt, setIsRetryAttempt] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answerStatus, setAnswerStatus] = useState<"IDLE" | "CORRECT" | "WRONG">("IDLE");
  const [showLevelClearModal, setShowLevelClearModal] = useState<boolean>(false);
  const [showLessonKnowledgeCard, setShowLessonKnowledgeCard] = useState<boolean>(false);

  // Knowledge Handbook Modal
  const [showHandbook, setShowHandbook] = useState<boolean>(false);
  const [handbookUnitFilter, setHandbookUnitFilter] = useState<number>(0); // 0 = all
  const [handbookSearchQuery, setHandbookSearchQuery] = useState<string>("");

  const autoNextTimeoutRef = useRef<number | null>(null);

  // Timer Effect
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      if (autoNextTimeoutRef.current) {
        clearTimeout(autoNextTimeoutRef.current);
      }
    };
  }, []);

  // Sync wrong questions to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_WRONG_QUESTIONS, JSON.stringify(wrongQuestions));
    } catch {
      // storage fallback
    }
  }, [wrongQuestions]);

  const handleUpdateWrongQuestion = (id: number, updates: Partial<WrongQuestionRecord>) => {
    setWrongQuestions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleRemoveWrongQuestion = (id: number) => {
    setWrongQuestions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAllWrongQuestions = () => {
    setWrongQuestions([]);
    try {
      localStorage.removeItem(STORAGE_KEY_WRONG_QUESTIONS);
    } catch {
      // storage fallback
    }
  };

  const handleClearMasteredWrongQuestions = () => {
    setWrongQuestions((prev) => prev.filter((item) => !item.mastered));
  };

  const handleEnterLessonFromWrongQ = (lessonId: number) => {
    const target = LESSONS_DATA.find((l) => l.id === lessonId);
    if (target) {
      handleEnterLevel(target);
    }
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    soundFX.enabled = next;
    if (next) soundFX.playClick();
  };


  const saveProgressToStorage = (updates?: Partial<SavedGameProgress>) => {
    try {
      const nextProgress: SavedGameProgress = {
        version: 2,
        lastLessonId: updates?.lastLessonId ?? activeLesson.id,
        lastQuestionIndex: updates?.lastQuestionIndex ?? currentQIndex,
        currentUnlockedLevel: updates?.currentUnlockedLevel ?? currentUnlockedLevel,
        clearedLevels: updates?.clearedLevels ?? clearedLevels,
        answeredQuestionIds: updates?.answeredQuestionIds ?? answeredQuestionIds,
        score: updates?.score ?? score,
        elapsedSeconds: updates?.elapsedSeconds ?? elapsedSeconds,
        timestamp: Date.now(),
      };
      localStorage.setItem(STORAGE_KEY_GAME_PROGRESS, JSON.stringify(nextProgress));
      setSavedPosition({
        lessonId: nextProgress.lastLessonId,
        qIndex: nextProgress.lastQuestionIndex,
        timestamp: nextProgress.timestamp,
      });
    } catch {
      // storage fallback
    }
  };

  const handleStartGame = () => {
    soundFX.playClick();
    setTimerRunning(true);
    setScreen("MAP");
  };

  const handleEnterLevel = (lesson: LessonData, startQuestionIndex = 0) => {
    const isUnlocked = freeUnlockAll || lesson.id <= currentUnlockedLevel || clearedLevels.includes(lesson.id);
    if (!isUnlocked) return;

    soundFX.playClick();
    if (autoNextTimeoutRef.current) {
      clearTimeout(autoNextTimeoutRef.current);
    }

    const choiceList = lesson.questions.filter((q) => q.type !== "judgment");
    const judgmentList = lesson.questions.filter((q) => q.type === "judgment");

    // Maintain 10 choice questions first, then 5 judgment questions
    const preparedChoices: ShuffledQuestion[] = choiceList.map((q) => ({
      ...q,
      shuffledOptions: shuffleArray(q.options)
    }));

    const preparedJudgments: ShuffledQuestion[] = judgmentList.map((q) => ({
      ...q,
      shuffledOptions: ["正确", "错误"]
    }));

    const preparedQuestions = [...preparedChoices, ...preparedJudgments];

    const targetIndex =
      startQuestionIndex >= 0 && startQuestionIndex < preparedQuestions.length
        ? startQuestionIndex
        : 0;

    setActiveLesson(lesson);
    setLevelQuestions(preparedQuestions);
    setCurrentQIndex(targetIndex);
    setIsRetryAttempt(false);
    setSelectedOption(null);
    setAnswerStatus("IDLE");
    setShowLevelClearModal(false);
    setShowLessonKnowledgeCard(false);
    setScreen("QUIZ");

    saveProgressToStorage({
      lastLessonId: lesson.id,
      lastQuestionIndex: targetIndex,
    });
  };

  const handleResumeSavedProgress = () => {
    soundFX.playClick();
    setTimerRunning(true);
    const targetLessonId = savedPosition?.lessonId ?? currentUnlockedLevel ?? 1;
    const targetQIndex = savedPosition?.qIndex ?? 0;
    const lesson = LESSONS_DATA.find((l) => l.id === targetLessonId) || LESSONS_DATA[0];
    handleEnterLevel(lesson, targetQIndex);
  };

  const handleResetProgressConfirm = () => {
    if (window.confirm("确定要重新从第1关开始吗？已解锁的关卡记录和历史得分将被重置，错题本中的错题记录将继续为您保留。")) {
      soundFX.playClick();
      setCurrentUnlockedLevel(1);
      setClearedLevels([]);
      setAnsweredQuestionIds([]);
      setScore(0);
      setElapsedSeconds(0);
      setSavedPosition(null);
      try {
        localStorage.removeItem(STORAGE_KEY_GAME_PROGRESS);
      } catch {
        // storage fallback
      }
      setScreen("START");
    }
  };

  const handleSelectOption = (optionText: string) => {
    if (answerStatus !== "IDLE") return;
    const currentQ = levelQuestions[currentQIndex];
    if (!currentQ) return;

    setSelectedOption(optionText);

    if (optionText === currentQ.answer) {
      setAnswerStatus("CORRECT");
      soundFX.playCorrect();

      const earned = isRetryAttempt ? 5 : 10;
      let newScore = score;
      let newAnsweredIds = answeredQuestionIds;
      if (!answeredQuestionIds.includes(currentQ.id)) {
        newScore = score + earned;
        newAnsweredIds = [...answeredQuestionIds, currentQ.id];
        setScore(newScore);
        setAnsweredQuestionIds(newAnsweredIds);
      }

      autoNextTimeoutRef.current = window.setTimeout(() => {
        if (currentQIndex + 1 < levelQuestions.length) {
          const nextIndex = currentQIndex + 1;
          setCurrentQIndex(nextIndex);
          setIsRetryAttempt(false);
          setSelectedOption(null);
          setAnswerStatus("IDLE");
          setShowLessonKnowledgeCard(false);

          saveProgressToStorage({
            lastLessonId: activeLesson.id,
            lastQuestionIndex: nextIndex,
            score: newScore,
            answeredQuestionIds: newAnsweredIds,
          });
        } else {
          handleCompleteLevel(activeLesson);
        }
      }, 1000);
    } else {
      setAnswerStatus("WRONG");
      soundFX.playWrong();
      setIsRetryAttempt(true);

      // 错题自动收集入错题本！
      setWrongQuestions((prev) => {
        const existingIndex = prev.findIndex((item) => item.id === currentQ.id);
        if (existingIndex >= 0) {
          const existing = prev[existingIndex];
          const updatedAnswers = existing.userWrongAnswers.includes(optionText)
            ? existing.userWrongAnswers
            : [...existing.userWrongAnswers, optionText];
          const next = [...prev];
          next[existingIndex] = {
            ...existing,
            wrongCount: existing.wrongCount + 1,
            lastWrongAt: Date.now(),
            userWrongAnswers: updatedAnswers,
            mastered: false
          };
          return next;
        } else {
          const newRecord: WrongQuestionRecord = {
            id: currentQ.id,
            lessonId: activeLesson.id,
            lessonTitle: activeLesson.lessonTitle,
            lessonIcon: activeLesson.icon,
            plantName: activeLesson.plantName,
            unitId: activeLesson.unitId,
            unitName: activeLesson.unitName,
            type: currentQ.type || "choice",
            question: currentQ.question,
            options: currentQ.options,
            answer: currentQ.answer,
            explanation: currentQ.explanation,
            relatedKnowledge: currentQ.relatedKnowledge,
            wrongCount: 1,
            userWrongAnswers: [optionText],
            firstWrongAt: Date.now(),
            lastWrongAt: Date.now(),
            mastered: false
          };
          return [newRecord, ...prev];
        }
      });
    }
  };

  const handleRetryQuestion = () => {
    soundFX.playClick();
    setLevelQuestions((prev) =>
      prev.map((q, idx) =>
        idx === currentQIndex
          ? {
              ...q,
              shuffledOptions:
                q.type === "judgment"
                  ? ["正确", "错误"]
                  : shuffleArray(q.options)
            }
          : q
      )
    );
    setSelectedOption(null);
    setAnswerStatus("IDLE");
  };

  const handleCompleteLevel = (completedLesson: LessonData) => {
    const updatedCleared = clearedLevels.includes(completedLesson.id)
      ? clearedLevels
      : [...clearedLevels, completedLesson.id];
    setClearedLevels(updatedCleared);

    let nextUnlocked = currentUnlockedLevel;
    if (completedLesson.id >= currentUnlockedLevel && completedLesson.id < 24) {
      nextUnlocked = completedLesson.id + 1;
      setCurrentUnlockedLevel(nextUnlocked);
    }

    const nextLessonId = Math.min(completedLesson.id + 1, 24);
    saveProgressToStorage({
      lastLessonId: nextLessonId,
      lastQuestionIndex: 0,
      clearedLevels: updatedCleared,
      currentUnlockedLevel: nextUnlocked,
    });

    if (updatedCleared.length >= 24) {
      setTimerRunning(false);
      soundFX.playVictory();
      setScreen("VICTORY");
    } else {
      soundFX.playLevelClear();
      setShowLevelClearModal(true);
    }
  };

  const handleNextLevelFromModal = () => {
    soundFX.playClick();
    setShowLevelClearModal(false);
    const nextLvl = LESSONS_DATA.find((l) => l.id === activeLesson.id + 1);
    if (nextLvl) {
      handleEnterLevel(nextLvl, 0);
    } else {
      setScreen("MAP");
    }
  };

  const handleRestartGame = () => {
    soundFX.playClick();
    if (autoNextTimeoutRef.current) {
      clearTimeout(autoNextTimeoutRef.current);
    }
    setCurrentUnlockedLevel(1);
    setClearedLevels([]);
    setAnsweredQuestionIds([]);
    setScore(0);
    setElapsedSeconds(0);
    setTimerRunning(true);
    setShowLevelClearModal(false);
    setScreen("MAP");
  };

  const unmasteredWrongCount = useMemo(
    () => wrongQuestions.filter((q) => !q.mastered).length,
    [wrongQuestions]
  );

  // Winding snake rows (4 nodes per row, 6 rows)
  const snakeRows = useMemo(() => {
    const rows: { rowIndex: number; reversed: boolean; items: LessonData[] }[] = [];
    for (let r = 0; r < 6; r++) {
      const slice = LESSONS_DATA.slice(r * 4, r * 4 + 4);
      const reversed = r % 2 === 1;
      rows.push({
        rowIndex: r,
        reversed,
        items: reversed ? [...slice].reverse() : slice
      });
    }
    return rows;
  }, []);

  // Filtered Handbook items
  const filteredHandbookLessons = useMemo(() => {
    return LESSONS_DATA.filter((l) => {
      if (handbookUnitFilter !== 0 && l.unitId !== handbookUnitFilter) {
        return false;
      }
      if (handbookSearchQuery.trim()) {
        const query = handbookSearchQuery.toLowerCase();
        const inTitle = l.lessonTitle.toLowerCase().includes(query);
        const inPoints = l.corePoints.some((cp) => cp.title.toLowerCase().includes(query) || cp.content.toLowerCase().includes(query));
        const inMnemonic = l.mnemonic.toLowerCase().includes(query);
        return inTitle || inPoints || inMnemonic;
      }
      return true;
    });
  }, [handbookUnitFilter, handbookSearchQuery]);

  const currentQ = levelQuestions[currentQIndex];
  const isCurrentQAnswered = currentQ && answeredQuestionIds.includes(currentQ.id);
  const completedQCount = answeredQuestionIds.length;
  const displayQNum = Math.min(
    TOTAL_QUESTIONS_COUNT,
    isCurrentQAnswered ? completedQCount : completedQCount + 1
  );
  const totalProgressPct = Math.max(
    1,
    Math.min(100, Math.round((completedQCount / TOTAL_QUESTIONS_COUNT) * 100))
  );

  const levelTotal = levelQuestions.length || 20;
  const levelProgressPct = Math.max(
    5,
    Math.min(
      100,
      Math.round(((currentQIndex + (answerStatus === "CORRECT" ? 1 : 0)) / levelTotal) * 100)
    )
  );

  const maxPossibleScore = TOTAL_QUESTIONS_COUNT * 10;
  const scorePercent = Math.round((score / maxPossibleScore) * 100);
  const ratingInfo = useMemo(() => {
    if (scorePercent >= 90) {
      return {
        title: "科学小博士",
        badgeIcon: "🏅",
        color: "#FFD700",
        desc: "卓越非凡！你完全掌握了四年级上册全部24课的所有科学原理与实验知识！"
      };
    }
    if (scorePercent >= 70) {
      return {
        title: "科学小达人",
        badgeIcon: "🌟",
        color: "#90EE90",
        desc: "非常优秀！你已经扎实掌握了绝大多数科学探究要点与生活常识！"
      };
    }
    if (scorePercent >= 50) {
      return {
        title: "科学小新星",
        badgeIcon: "🌱",
        color: "#87CEEB",
        desc: "表现良好！多复习各课知识点学习卡与易错提醒，就能晋级科学小博士！"
      };
    }
    return {
      title: "科学小新手",
      badgeIcon: "🔍",
      color: "#FF6347",
      desc: "科学探索永无止境！仔细阅读每课的核心知识点宝典，再次挑战吧！"
    };
  }, [scorePercent]);

  const savedLesson = useMemo(() => {
    const id = savedPosition?.lessonId ?? currentUnlockedLevel ?? 1;
    return LESSONS_DATA.find((l) => l.id === id) || LESSONS_DATA[0];
  }, [savedPosition, currentUnlockedLevel]);

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-between relative overflow-x-hidden text-slate-900"
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {/* 🌲 童话森林清晨背景：清晨阳光穿过高大树木洒下光柱，薄雾弥漫，蕨类植物和小蘑菇点缀，柔和绿色与暖金色调，梦幻治愈 */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden z-0 select-none">
        {/* 童话森林高清插画背景 */}
        <img
          src="/src/assets/images/fairy_forest_bg_1791692146367.jpg"
          alt="童话森林清晨阳光背景"
          className="w-full h-full object-cover object-center filter brightness-[0.93] contrast-[1.04]"
          referrerPolicy="no-referrer"
        />

        {/* 柔和绿色与暖金色调梦幻氛围遮罩 */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at 50% 10%, rgba(254, 240, 138, 0.35) 0%, rgba(74, 222, 128, 0.22) 40%, rgba(20, 83, 45, 0.65) 85%, rgba(15, 35, 25, 0.82) 100%)",
          }}
        />

        {/* 清晨阳光穿过高大树木洒下的金色光柱 (God Rays) */}
        <div className="absolute inset-0 god-rays-overlay pointer-events-none opacity-50 mix-blend-screen" />

        {/* 森林晨雾飘渺弥漫层 (Morning Mist Drift) */}
        <div className="absolute inset-x-0 bottom-0 h-[48vh] mist-drift-layer pointer-events-none opacity-55" />

        {/* 左上角与右上角树叶蔓藤随风轻摇 */}
        <div className="absolute top-2 left-3 sm:left-6 flex items-center gap-1 text-2xl sm:text-3xl opacity-90 animate-leaf-sway">
          <span>🌿</span>
          <span className="text-lg sm:text-xl">🍃</span>
        </div>
        <div
          className="absolute top-2 right-3 sm:right-6 flex items-center gap-1 text-2xl sm:text-3xl opacity-90 animate-leaf-sway"
          style={{ animationDelay: "1.5s" }}
        >
          <span className="text-lg sm:text-xl">🍃</span>
          <span>🌿</span>
        </div>

        {/* 梦幻森林萤火微粒与精灵之光 */}
        <div className="absolute top-1/4 left-1/4 text-2xl opacity-90 animate-firefly">✨</div>
        <div className="absolute top-1/3 right-1/4 text-3xl opacity-85 animate-firefly" style={{ animationDelay: "1.3s" }}>🌟</div>
        <div className="absolute top-2/3 left-1/5 text-xl opacity-80 animate-firefly" style={{ animationDelay: "2.1s" }}>✨</div>
        <div className="absolute bottom-1/3 right-1/4 text-2xl opacity-90 animate-firefly" style={{ animationDelay: "0.8s" }}>✨</div>

        {/* 蕨类植物和小蘑菇点缀 */}
        <div className="hidden sm:block absolute bottom-4 left-6 text-4xl opacity-90 animate-leaf-sway">
          🌿
        </div>
        <div className="hidden sm:block absolute bottom-5 left-16 text-3xl opacity-90 animate-float-slow" style={{ animationDelay: "0.9s" }}>
          🍄
        </div>
        <div className="hidden sm:block absolute bottom-3 right-8 text-4xl opacity-90 animate-leaf-sway" style={{ animationDelay: "1.8s" }}>
          🌿
        </div>
        <div className="hidden sm:block absolute bottom-5 right-20 text-3xl opacity-90 animate-float-slow" style={{ animationDelay: "1.4s" }}>
          🍄
        </div>
        <div className="hidden sm:block absolute bottom-8 left-1/3 text-2xl opacity-80 animate-float-slow" style={{ animationDelay: "2.2s" }}>
          🦔
        </div>
        <div className="hidden sm:block absolute bottom-8 right-1/3 text-2xl opacity-80 animate-float-slow" style={{ animationDelay: "2.7s" }}>
          🦋
        </div>
      </div>

      {/* Top Header */}
      <header
        className="relative z-20 w-full max-w-6xl mx-auto px-4 pt-4 pb-2 flex items-center justify-between gap-4"
        style={{ margin: "0 auto", width: "100%", maxWidth: "72rem" }}
      >
        <button
          onClick={() => {
            soundFX.playClick();
            setScreen("START");
          }}
          className="btn-cartoon flex items-center gap-2.5 bg-white border-3 border-slate-900 rounded-2xl px-4 py-2 shadow-[0_4px_0_#0f172a] font-black text-slate-900 text-base sm:text-lg whitespace-nowrap shrink-0"
        >
          <span>🌲</span>
          <span>森林科学大探险</span>
        </button>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
          <button
            onClick={() => {
              soundFX.playClick();
              setShowWrongQuestionsModal(true);
            }}
            className="btn-cartoon relative bg-[#FF6347] hover:bg-[#ff4d2e] border-3 border-slate-900 rounded-xl px-3 py-1.5 shadow-[0_4px_0_#0f172a] font-black text-white text-xs sm:text-sm whitespace-nowrap shrink-0 flex items-center gap-1.5"
            title="查阅与消灭所有做错的题目"
          >
            <span>📕 错题收集</span>
            <span
              className={`rounded-full px-1.5 py-0.2 text-[11px] font-black ${
                unmasteredWrongCount > 0
                  ? "bg-white text-red-600 animate-pulse"
                  : "bg-red-800 text-white"
              }`}
            >
              {unmasteredWrongCount > 0 ? unmasteredWrongCount : wrongQuestions.length}
            </span>
          </button>

          <button
            onClick={() => {
              soundFX.playClick();
              setShowHandbook(true);
            }}
            className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-xl px-3 py-1.5 shadow-[0_4px_0_#0f172a] font-black text-slate-900 text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            📖 24课知识宝典
          </button>

          <button
            onClick={toggleSound}
            className="btn-cartoon bg-white border-3 border-slate-900 rounded-xl px-3 py-1.5 shadow-[0_4px_0_#0f172a] font-black text-slate-900 text-xs sm:text-sm whitespace-nowrap shrink-0"
          >
            {soundEnabled ? "🔊 音效开" : "🔇 音效关"}
          </button>
        </div>
      </header>

      {/* Main Content Area: Centered on desktop & mobile */}
      <main
        className="relative z-10 flex-1 w-full max-w-5xl mx-auto px-4 py-4 flex flex-col justify-center items-center"
        style={{ margin: "0 auto", width: "100%", maxWidth: "64rem" }}
      >
        {/* ==================== 1. 开始页面 ==================== */}
        {screen === "START" && (
          <div className="w-full max-w-2xl mx-auto bg-white/95 backdrop-blur-sm border-4 border-slate-900 rounded-[32px] p-6 sm:p-10 shadow-[0_12px_0_#0f172a,0_20px_35px_rgba(0,0,0,0.22)] text-center animate-pop-celebrate">
            <div className="inline-flex items-center gap-2 bg-[#90EE90] border-3 border-slate-900 rounded-full px-5 py-1.5 font-black text-slate-900 text-sm sm:text-base shadow-[0_4px_0_#0f172a] mb-5">
              <span>🌲</span>
              <span>童话森林探险 · 24种神奇植物与360道科学挑战</span>
            </div>

            <div className="flex justify-center items-end sm:items-center gap-2 sm:gap-5 my-3">
              <div className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center animate-leaf-sway">
                <img
                  src={cutePineTreeImg}
                  alt="可爱的童话小松树"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain mix-blend-multiply select-none pointer-events-none"
                />
              </div>
              <div className="animate-float-slow shrink-0">
                <LittleScientistAvatar size={128} mood="happy" />
              </div>
              <div
                className="w-20 h-20 sm:w-28 sm:h-28 shrink-0 flex items-center justify-center animate-leaf-sway"
                style={{ animationDelay: "0.8s" }}
              >
                <img
                  src={cutePottedPlantImg}
                  alt="可爱微笑的小盆栽"
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="w-full h-full object-contain mix-blend-multiply select-none pointer-events-none"
                />
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight mt-3 mb-2">
              森林科学大探险：24植物闯关大冒险
            </h1>
            <p className="text-slate-700 font-bold text-sm sm:text-base max-w-xl mx-auto mb-5">
              清晨阳光透过高大树木洒下光柱，穿梭在薄雾、蕨类与小蘑菇的童话森林中！每关配置10道选择题+5道判断题（共360题），自动保存进度，随时接着上次闯关！
            </p>

            {/* 🌟 上次答题记录恢复卡片（核心新增：接上上次做到的地方） */}
            {savedPosition && (
              <div className="bg-gradient-to-r from-emerald-100 via-amber-50 to-green-100 border-4 border-slate-900 rounded-3xl p-5 shadow-[0_8px_0_#0f172a] text-left mb-6 animate-pop-celebrate">
                <div className="flex items-center justify-between flex-wrap gap-2 mb-2">
                  <div className="inline-flex items-center gap-2 bg-[#90EE90] border-2 border-slate-900 rounded-full px-3 py-1 text-xs font-black text-slate-900">
                    <span className="animate-pulse">💾</span>
                    <span>已自动记录上次答题位置（无需从头开始）</span>
                  </div>
                  <span className="text-[11px] font-bold text-slate-500">
                    上次保存：{new Date(savedPosition.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <div className="flex items-center gap-3 my-2.5">
                  <span className="text-4xl p-2.5 bg-white border-3 border-slate-900 rounded-2xl shadow-[0_3px_0_#0f172a]">
                    {savedLesson.icon}
                  </span>
                  <div>
                    <div className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2 flex-wrap">
                      <span>第 {savedLesson.id} 关 · {savedLesson.plantName}</span>
                      <span className="text-xs bg-amber-200 border border-slate-900 rounded-lg px-2 py-0.5 font-black">
                        {savedLesson.shortName}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-bold text-slate-700 mt-1">
                      进度：已学到第 <span className="text-emerald-700 font-black text-base">{savedPosition.qIndex + 1}</span> / 15 题 · 当前总分：<span className="text-amber-700 font-black">{score}</span> 分 · 已通关：<span className="text-sky-700 font-black">{clearedLevels.length}</span> / 24 关
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-4">
                  <button
                    onClick={handleResumeSavedProgress}
                    className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] text-slate-900 font-black text-base sm:text-lg py-3 px-6 rounded-2xl border-3 border-slate-900 shadow-[0_5px_0_#0f172a] inline-flex items-center gap-2"
                  >
                    <span>🚀</span>
                    <span>继续探险：从第 {savedPosition.qIndex + 1} 题继续答题</span>
                  </button>

                  <button
                    onClick={() => {
                      soundFX.playClick();
                      setTimerRunning(true);
                      setScreen("MAP");
                    }}
                    className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] text-slate-900 font-black text-sm sm:text-base py-3 px-4 rounded-2xl border-3 border-slate-900 shadow-[0_4px_0_#0f172a] inline-flex items-center gap-1.5"
                  >
                    <span>🗺️</span>
                    <span>进入探险地图</span>
                  </button>

                  <button
                    onClick={handleResetProgressConfirm}
                    className="btn-cartoon bg-white hover:bg-slate-100 text-slate-600 font-bold text-xs py-3 px-3 rounded-2xl border-2 border-slate-400 inline-flex items-center gap-1"
                    title="重置进度并从第1关开始"
                  >
                    <span>🔄</span>
                    <span>重置从第1关开始</span>
                  </button>
                </div>
              </div>
            )}

            {/* Core Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left mb-6">
              <div className="bg-[#E0F7FA] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>🌲</span>
                  <span>24关·自由选关植物</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1 leading-relaxed">
                  涵盖松树、绿竹等24种植物！全部关卡自由选做，每关15题（10选择+5判断），共360题！
                </p>
              </div>

              <div className="bg-[#F0FDF4] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>💾</span>
                  <span>自动记忆随时续答</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1 leading-relaxed">
                  随时自动记录做到第几题与得分，重新打开无需从头开始，无缝接上上次探险！
                </p>
              </div>

              <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>📕</span>
                  <span>错题特训集中营</span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-700 mt-1 leading-relaxed">
                  答错自动集中收录进错题本，支持按单元与类型筛选、专项错题特训与考点复习！
                </p>
              </div>
            </div>

            {/* Units Strip */}
            <div className="bg-emerald-50/80 border-3 border-slate-900 rounded-2xl p-3 mb-6 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-black text-slate-800">
              <span className="text-sky-900">🌲 第1单元：空气 (1-4课)</span>
              <span>·</span>
              <span className="text-emerald-900">🍅 第2单元：动植物 (5-9课)</span>
              <span>·</span>
              <span className="text-amber-900">🧲 第3单元：磁铁电路 (10-15课)</span>
              <span>·</span>
              <span className="text-orange-900">🥁 第4单元：声音 (16-20课)</span>
              <span>·</span>
              <span className="text-rose-900">🪷 第5单元：小乐器 (21-24课)</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {!savedPosition && (
                <button
                  onClick={handleStartGame}
                  className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] text-slate-900 font-black text-xl sm:text-2xl py-4 px-10 rounded-2xl border-4 border-slate-900 shadow-[0_8px_0_#0f172a] inline-flex items-center gap-3"
                >
                  <span>🚀</span>
                  <span>开始科学探险</span>
                </button>
              )}

              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowHandbook(true);
                }}
                className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] text-slate-900 font-black text-lg py-4 px-6 rounded-2xl border-4 border-slate-900 shadow-[0_6px_0_#0f172a] inline-flex items-center gap-2"
              >
                <span>📖</span>
                <span>查阅24课全知识点宝典</span>
              </button>

              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowWrongQuestionsModal(true);
                }}
                className="btn-cartoon bg-[#FF6347] hover:bg-[#ff4d2e] text-white font-black text-lg py-4 px-6 rounded-2xl border-4 border-slate-900 shadow-[0_6px_0_#0f172a] inline-flex items-center gap-2"
              >
                <span>📕</span>
                <span>错题收集本 ({unmasteredWrongCount > 0 ? `待消灭 ${unmasteredWrongCount} 题` : `${wrongQuestions.length} 题`})</span>
              </button>
            </div>
          </div>
        )}

        {/* ==================== 2. 探险地图页面 ==================== */}
        {screen === "MAP" && (
          <div className="w-full max-w-5xl mx-auto flex flex-col gap-4 animate-pop-celebrate">
            <div className="bg-white border-4 border-slate-900 rounded-3xl p-3.5 sm:p-4 shadow-[0_8px_0_#0f172a] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <LittleScientistAvatar size={50} mood="happy" />
                <div>
                  <h2 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-1.5">
                    <span>🌲</span>
                    <span>森林探险地图（24植物关卡 · 共360题）</span>
                  </h2>
                  <p className="text-xs sm:text-sm font-bold text-slate-600">
                    全部24关均已解锁，可自主点击任意植物关卡直接答题！每关15题，进度实时自动保存！
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                <button
                  onClick={() => {
                    soundFX.playClick();
                    setShowWrongQuestionsModal(true);
                  }}
                  className="btn-cartoon bg-[#FF6347] hover:bg-[#ff4d2e] border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-white text-xs whitespace-nowrap shrink-0 flex items-center gap-1 shadow-[0_3px_0_#0f172a]"
                  title="查阅错题本与消灭错题"
                >
                  <span>📕 错题本</span>
                  <span className="bg-white text-red-600 rounded-full px-1.5 py-0.2 text-[10px] font-black">
                    {unmasteredWrongCount > 0 ? `待消灭 ${unmasteredWrongCount}` : `${wrongQuestions.length}`}
                  </span>
                </button>

                <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-slate-900 text-sm tabular-nums flex items-center gap-1">
                  <span>⭐</span>
                  <span>通关: {clearedLevels.length}/24</span>
                </div>

                <div className="bg-[#F0FDF4] border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-emerald-800 text-sm tabular-nums flex items-center gap-1">
                  <span>🏆</span>
                  <span>总分: {score}</span>
                </div>

                <div className="bg-[#E0F7FA] border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-sky-900 text-sm tabular-nums flex items-center gap-1">
                  <span>⏱️</span>
                  <span>{formatTimer(elapsedSeconds)}</span>
                </div>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    setFreeUnlockAll((prev) => !prev);
                  }}
                  className={`btn-cartoon border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-xs whitespace-nowrap shrink-0 ${
                    freeUnlockAll
                      ? "bg-[#90EE90] hover:bg-[#7ae87a] text-slate-900"
                      : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                  }`}
                  title="切换自由选关或顺序闯关模式"
                >
                  {freeUnlockAll ? "🔓 自由选关中" : "🔒 顺序闯关"}
                </button>
              </div>
            </div>

            {/* 上次答题记忆快速恢复横幅 */}
            {savedPosition && (
              <div className="bg-gradient-to-r from-amber-100 via-emerald-100 to-amber-100 border-3 border-slate-900 rounded-2xl px-4 py-2.5 shadow-[0_4px_0_#0f172a] flex flex-wrap items-center justify-between gap-3 animate-pop-celebrate">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📍</span>
                  <span className="text-xs sm:text-sm font-black text-slate-900">
                    上次答题记忆点：第 {savedPosition.lessonId} 关 · {savedLesson.icon} {savedLesson.plantName}（已作答至第 {savedPosition.qIndex + 1} / 15 题）
                  </span>
                </div>
                <button
                  onClick={handleResumeSavedProgress}
                  className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-2 border-slate-900 rounded-xl px-4 py-1.5 text-xs sm:text-sm font-black text-slate-900 shadow-[0_3px_0_#0f172a] flex items-center gap-1.5"
                >
                  <span>⚡ 立即接上答题</span>
                </button>
              </div>
            )}

            {/* Map Canvas */}
            <div
              className="relative border-4 border-slate-900 rounded-[32px] p-5 sm:p-8 shadow-[0_12px_0_#0f172a] overflow-hidden"
              style={{
                background: "linear-gradient(180deg, #d8f3dc 0%, #b7e4c7 30%, #fefae0 68%, #d8f3dc 100%)"
              }}
            >
              <div className="pointer-events-none select-none absolute inset-0 z-0 opacity-80">
                <span className="absolute top-4 left-4 text-3xl sm:text-4xl">🌲🌳</span>
                <span className="absolute top-6 right-8 text-3xl sm:text-4xl">🎋🌿</span>
                <span className="absolute top-[22%] left-6 text-3xl sm:text-4xl">🍃🍄</span>
                <span className="absolute top-[36%] right-5 text-3xl sm:text-4xl">🌳🍅🦋</span>
                <span className="absolute top-[54%] left-4 text-3xl sm:text-4xl">🌵🍁🐿️</span>
                <span className="absolute top-[72%] right-6 text-3xl sm:text-4xl">🌸🌷🦔</span>
                <span className="absolute bottom-5 left-8 text-3xl sm:text-4xl">🪷🍇🦌</span>
                <span className="absolute bottom-4 right-10 text-3xl sm:text-4xl">🌲🪴🌳</span>
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-white/95 border-3 border-slate-900 rounded-2xl px-4 py-2.5 mb-6 text-xs sm:text-sm font-black text-slate-800">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span>🗺️ 森林路线：</span>
                  <span className="text-sky-700">1-4课 🌲空气</span>
                  <span>➔</span>
                  <span className="text-emerald-700">5-9课 🍅植物动物</span>
                  <span>➔</span>
                  <span className="text-amber-700">10-15课 🧲磁铁电路</span>
                  <span>➔</span>
                  <span className="text-orange-700">16-20课 🥁声音</span>
                  <span>➔</span>
                  <span className="text-rose-700">21-24课 🪷小乐器</span>
                </div>
                <div className="flex items-center gap-2">
                  <span>⭐ 已通关</span>
                  <span>🔓 任意关可直接点击</span>
                </div>
              </div>

              {/* Snake Road & Nodes */}
              <div className="relative z-10 flex flex-col gap-7 sm:gap-9">
                {snakeRows.map((row, rIdx) => (
                  <div key={row.rowIndex} className="relative">
                    <div
                      className="hidden sm:block absolute top-11 left-[12%] right-[12%] h-3.5 bg-amber-200 border-y-3 border-slate-900 rounded-full z-0"
                      style={{
                        backgroundImage: "repeating-linear-gradient(90deg, #b08968 0px, #b08968 16px, #7f5539 16px, #7f5539 28px)"
                      }}
                    />
                    {rIdx < snakeRows.length - 1 && (
                      <div
                        className={`hidden sm:block absolute top-12 w-3.5 h-28 bg-[#8f623c] border-x-3 border-slate-900 z-0 ${
                          row.reversed ? "left-[12%]" : "right-[12%]"
                        }`}
                      />
                    )}

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 relative z-10">
                      {row.items.map((lesson) => {
                        const isCleared = clearedLevels.includes(lesson.id);
                        const isCurrent = savedPosition ? lesson.id === savedPosition.lessonId : lesson.id === currentUnlockedLevel;
                        const isUnlocked = freeUnlockAll || lesson.id <= currentUnlockedLevel || isCleared;

                        return (
                          <div key={lesson.id} className="flex flex-col items-center text-center">
                            <button
                              onClick={() => handleEnterLevel(lesson)}
                              disabled={!isUnlocked}
                              className={`btn-cartoon relative w-20 h-20 sm:w-24 sm:h-24 rounded-full border-4 border-slate-900 flex flex-col items-center justify-center transition-all ${
                                isCurrent
                                  ? "bg-[#FFD700] animate-pulse-node cursor-pointer"
                                  : isCleared
                                  ? "bg-[#90EE90] hover:bg-[#7ae87a] shadow-[0_6px_0_#0f172a] cursor-pointer"
                                  : isUnlocked
                                  ? "bg-[#87CEEB] hover:bg-[#6ec3e8] shadow-[0_6px_0_#0f172a] cursor-pointer"
                                  : "bg-slate-200 opacity-75 cursor-not-allowed shadow-[0_5px_0_#475569]"
                              }`}
                              aria-label={`${lesson.lessonTitle} (${lesson.plantName})`}
                            >
                              {isCleared && (
                                <div className="absolute -top-3.5 bg-[#FFD700] border-2 border-slate-900 rounded-full px-2 py-0.5 text-[11px] font-black shadow-sm whitespace-nowrap">
                                  ⭐⭐⭐
                                </div>
                              )}
                              {isCurrent && (
                                <div className="absolute -top-9 z-20 pointer-events-none animate-walk-hop">
                                  <LittleScientistAvatar size={46} mood="excited" />
                                </div>
                              )}
                              <span className="text-2xl sm:text-3xl leading-none select-none">
                                {isUnlocked ? lesson.icon : "🔒"}
                              </span>
                              <span className="text-[11px] font-black text-slate-900 mt-1">
                                第{lesson.id}关
                              </span>
                            </button>

                            <div
                              onClick={() => isUnlocked && handleEnterLevel(lesson)}
                              className={`mt-2 px-2 py-1.5 rounded-xl border-2 border-slate-900 text-xs font-black max-w-[155px] shadow-[0_3px_0_#0f172a] ${
                                isCurrent
                                  ? "bg-[#FFD700] text-slate-900 cursor-pointer"
                                  : isCleared
                                  ? "bg-white text-emerald-900 cursor-pointer"
                                  : "bg-white/90 text-slate-700"
                              }`}
                            >
                              {/* 关卡专属植物徽章 */}
                              <div className="text-[11px] font-black text-emerald-900 flex items-center justify-center gap-1 bg-emerald-50 rounded-lg px-1.5 py-0.5 mb-1 border border-emerald-200">
                                <span>{lesson.icon}</span>
                                <span className="truncate">{lesson.plantName}</span>
                              </div>
                              <div className="truncate font-black">{lesson.shortName}</div>
                              <div className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100/90 rounded-md px-1 py-0.5 mt-0.5 border border-emerald-300">
                                共15题 (10选择+5判断)
                              </div>
                              {savedPosition?.lessonId === lesson.id && (
                                <div className="text-[9px] font-black text-amber-900 bg-amber-200 rounded px-1 mt-0.5 border border-amber-400">
                                  📌 上次答题点 (第 {savedPosition.qIndex + 1} 题)
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== 3. 答题页面 ==================== */}
        {screen === "QUIZ" && currentQ && (
          <div className="w-full max-w-3xl mx-auto flex flex-col gap-4 animate-pop-celebrate">
            <div className="bg-white border-4 border-slate-900 rounded-3xl p-3.5 sm:p-4 shadow-[0_7px_0_#0f172a] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    soundFX.playClick();
                    if (autoNextTimeoutRef.current) clearTimeout(autoNextTimeoutRef.current);
                    saveProgressToStorage({
                      lastLessonId: activeLesson.id,
                      lastQuestionIndex: currentQIndex,
                    });
                    setShowLessonKnowledgeCard(false);
                    setScreen("MAP");
                  }}
                  className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] border-3 border-slate-900 rounded-2xl px-3.5 py-1.5 font-black text-slate-900 text-sm shadow-[0_4px_0_#0f172a] whitespace-nowrap shrink-0"
                >
                  ⬅️ 返回地图
                </button>
                <div>
                  <div className="text-xs font-extrabold text-slate-500">
                    {activeLesson.unitName} · 第 {activeLesson.id} / 24 关
                  </div>
                  <h2 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-1.5 flex-wrap">
                    <span>{activeLesson.icon}</span>
                    <span className="text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg px-2 py-0.5">
                      {activeLesson.plantName}
                    </span>
                    <span>{activeLesson.lessonTitle}</span>
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="bg-emerald-50 border-2 border-emerald-400 rounded-xl px-2.5 py-1 text-xs font-black text-emerald-800 flex items-center gap-1 shadow-sm">
                  <span>💾</span>
                  <span>实时保存</span>
                </div>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    setShowWrongQuestionsModal(true);
                  }}
                  className="btn-cartoon bg-[#FF6347] hover:bg-[#ff4d2e] border-3 border-slate-900 rounded-2xl px-3 py-1.5 font-black text-white text-xs sm:text-sm shadow-[0_4px_0_#0f172a] flex items-center gap-1 shrink-0"
                  title="查阅错题本"
                >
                  <span>📕 错题本</span>
                  {unmasteredWrongCount > 0 && (
                    <span className="bg-white text-red-600 rounded-full px-1.5 py-0.2 text-[10px] font-black">
                      {unmasteredWrongCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => {
                    soundFX.playClick();
                    setShowLessonKnowledgeCard((prev) => !prev);
                  }}
                  className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-3.5 py-1.5 font-black text-slate-900 text-xs sm:text-sm shadow-[0_4px_0_#0f172a]"
                >
                  {showLessonKnowledgeCard ? "↩️ 返回答题" : "💡 本课全部知识点"}
                </button>
                <div className="bg-[#F0FDF4] border-3 border-slate-900 rounded-2xl px-3 py-1 font-black text-emerald-800 text-sm tabular-nums">
                  🏆 得分: {score}
                </div>
                <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl px-3 py-1 font-black text-slate-900 text-sm tabular-nums">
                  ⏱️ {formatTimer(elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* 【本课全部知识点学习锦囊】独立视图（只显示知识点，隐藏题目） */}
            {showLessonKnowledgeCard ? (
              <div className="bg-[#F0FDF4] border-4 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_0_#0f172a] animate-pop-celebrate">
                <div className="flex items-center justify-between gap-2 border-b-2 border-slate-900 pb-3 mb-4">
                  <h3 className="font-black text-emerald-950 text-base sm:text-xl flex items-center gap-2">
                    <span>📖</span>
                    <span>{activeLesson.lessonTitle} · 本课全知识点学习锦囊</span>
                  </h3>
                  <button
                    onClick={() => {
                      soundFX.playClick();
                      setShowLessonKnowledgeCard(false);
                    }}
                    className="btn-cartoon text-xs sm:text-sm font-black bg-white hover:bg-amber-50 border-2 border-slate-900 rounded-xl px-3 py-1 shrink-0"
                  >
                    返回答题
                  </button>
                </div>

                <div className="space-y-4 text-sm sm:text-base font-bold text-slate-800 leading-relaxed">
                  <div>
                    <span className="font-black text-slate-900">🎯 学习目标：</span>
                    {activeLesson.learningGoals.join("；")}
                  </div>

                  <div>
                    <div className="font-black text-slate-900 mb-1.5">📌 核心知识点拆解：</div>
                    <ul className="list-disc pl-5 space-y-1.5">
                      {activeLesson.corePoints.map((cp, idx) => (
                        <li key={idx}>
                          <strong className="text-emerald-900">{cp.title}</strong>：{cp.content}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {activeLesson.experiments.length > 0 && (
                    <div>
                      <div className="font-black text-slate-900 mb-1.5">🔬 核心实验探究：</div>
                      {activeLesson.experiments.map((exp, idx) => (
                        <div key={idx} className="bg-white/85 border-2 border-slate-900 rounded-xl p-3 mb-2">
                          <div><strong>【实验】</strong>{exp.name}</div>
                          <div><strong>【现象】</strong>{exp.phenomenon}</div>
                          <div><strong>【结论】</strong>{exp.conclusion}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeLesson.misconceptions.length > 0 && (
                    <div className="bg-[#FFF5F5] border-2 border-red-500 rounded-xl p-3 text-red-900">
                      <span className="font-black">⚠️ 避坑易错提醒：</span>
                      {activeLesson.misconceptions.map((m, idx) => (
                        <div key={idx} className="mt-1">
                          <span className="line-through text-red-600 mr-2">错误：{m.wrong}</span>
                          <span className="font-black text-green-700">正确：{m.correct}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="bg-[#FFF9DB] border-2 border-slate-900 rounded-xl p-3 font-black text-amber-950">
                    🌟 本课速记口诀：{activeLesson.mnemonic}
                  </div>
                </div>

                <div className="mt-5 flex justify-center">
                  <button
                    onClick={() => {
                      soundFX.playClick();
                      setShowLessonKnowledgeCard(false);
                    }}
                    className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-6 py-2.5 font-black text-slate-900 text-sm sm:text-base shadow-[0_5px_0_#0f172a]"
                  >
                    ↩️ 看完了，返回继续答题
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Progress Bar with Moving Scientist Character */}
                <div className="bg-white border-4 border-slate-900 rounded-3xl px-5 pt-6 pb-4 shadow-[0_7px_0_#0f172a]">
                  <div className="flex items-center justify-between text-xs sm:text-sm font-black text-slate-700 mb-3 flex-wrap gap-2">
                    <span className="tabular-nums flex items-center gap-1.5">
                      <span className="bg-[#E0F7FA] border-2 border-slate-900 rounded-xl px-2.5 py-1 text-sky-950 font-black">
                        🗺️ 全册大冒险总进度: 已答对 {completedQCount} / {TOTAL_QUESTIONS_COUNT} 题 ({totalProgressPct}%)
                      </span>
                    </span>
                    <span className="bg-[#FFD700] border-2 border-slate-900 rounded-xl px-3 py-1 text-slate-900 tabular-nums flex items-center gap-1.5">
                      <span>🚩 本关：第 <strong>{currentQIndex + 1}</strong> / {levelTotal} 题</span>
                      <span className="bg-white border border-slate-900 rounded-lg px-2 py-0.5 text-xs font-black text-slate-900">
                        {currentQ.type === "judgment"
                          ? `⚖️ 判断题 (第 ${currentQIndex - 9} / 5 题)`
                          : `📝 选择题 (第 ${currentQIndex + 1} / 10 题)`}
                      </span>
                    </span>
                  </div>

                  <div className="relative h-6 bg-slate-200 border-3 border-slate-900 rounded-full mt-6 mb-1">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${levelProgressPct}%`,
                        background: "linear-gradient(90deg, #90EE90 0%, #FFD700 100%)"
                      }}
                    />
                    <div
                      className={`absolute -top-9 -translate-x-1/2 transition-all duration-500 ease-out ${
                        answerStatus === "CORRECT" ? "animate-walk-hop" : ""
                      }`}
                      style={{ left: `${levelProgressPct}%` }}
                    >
                      <LittleScientistAvatar
                        size={48}
                        mood={answerStatus === "CORRECT" ? "excited" : answerStatus === "WRONG" ? "thinking" : "happy"}
                      />
                    </div>
                    <div className="absolute -right-2 -top-5 text-2xl select-none">🏁</div>
                  </div>

                  <div className="flex justify-between items-center text-[11px] font-black text-slate-500 mt-2">
                    <span>🟢 第1题 起步</span>
                    <span className="text-amber-800 bg-amber-100 border border-amber-300 rounded-lg px-2 py-0.5">
                      本关共15题：第1~10题为选择题 · 第11~15题为判断题
                    </span>
                    <span>🏁 第15题 通关</span>
                  </div>
                </div>

                {/* Question Card */}
                <div className="bg-white border-4 border-slate-900 rounded-[32px] p-5 sm:p-8 shadow-[0_10px_0_#0f172a]">
                  <div className="flex items-center justify-between gap-2 mb-4 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`border-2 border-slate-900 rounded-xl px-3 py-1 text-xs sm:text-sm font-black ${
                          currentQ.type === "judgment"
                            ? "bg-[#E0F7FA] text-sky-900"
                            : "bg-[#FFF9DB] text-amber-900"
                        }`}
                      >
                        {currentQ.type === "judgment" ? "⚖️【判断题】请判断对错" : "📝【选择题】单项选择"}
                      </span>
                      <span className="bg-[#87CEEB] border-2 border-slate-900 rounded-xl px-2.5 py-1 text-xs font-black text-slate-900">
                        {isRetryAttempt ? "🔄 重试答题（+5分）" : "⭐ 首次答题（+10分）"}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      对应知识点：{currentQ.relatedKnowledge}
                    </span>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 leading-relaxed mb-6">
                    {currentQ.question}
                  </h3>

                  <div className={currentQ.type === "judgment" ? "grid grid-cols-1 sm:grid-cols-2 gap-4" : "flex flex-col gap-3.5"}>
                    {currentQ.shuffledOptions.map((optText, idx) => {
                      const letters = ["A", "B", "C", "D"];
                      const isSelected = selectedOption === optText;
                      const isCorrectChoice = answerStatus === "CORRECT" && isSelected;
                      const isWrongChoice = answerStatus === "WRONG" && isSelected;
                      const isTrue = optText === "正确";

                      return (
                        <button
                          key={idx}
                          onClick={() => handleSelectOption(optText)}
                          disabled={answerStatus !== "IDLE"}
                          className={`btn-cartoon w-full text-left border-3.5 border-slate-900 rounded-2xl p-4 flex items-center gap-3.5 shadow-[0_5px_0_#0f172a] transition-all ${
                            isCorrectChoice
                              ? "animate-flash-green bg-[#90EE90] text-slate-900"
                              : isWrongChoice
                              ? "animate-shake-red bg-[#FF6347] text-white"
                              : currentQ.type === "judgment"
                              ? isTrue
                                ? "bg-[#F0FDF4] hover:bg-[#dcfce7] text-slate-900"
                                : "bg-[#FFF5F5] hover:bg-[#fee2e2] text-slate-900"
                              : "bg-slate-50 hover:bg-[#E0F7FA] text-slate-900"
                          }`}
                        >
                          <span
                            className={`w-11 h-11 rounded-xl border-2.5 border-slate-900 flex items-center justify-center font-black text-lg shrink-0 ${
                              isWrongChoice
                                ? "bg-white text-red-600"
                                : currentQ.type === "judgment"
                                ? isTrue
                                  ? "bg-emerald-400 text-slate-900"
                                  : "bg-rose-400 text-white"
                                : "bg-[#FFD700] text-slate-900"
                            }`}
                          >
                            {currentQ.type === "judgment" ? (isTrue ? "✅" : "❌") : letters[idx]}
                          </span>
                          <span className="text-base sm:text-xl font-extrabold leading-snug flex-1">
                            {currentQ.type === "judgment" ? `${optText} (${isTrue ? "对" : "错"})` : optText}
                          </span>
                          {isCorrectChoice && (
                            <span className="text-xl font-black shrink-0">✅ +{isRetryAttempt ? 5 : 10}分</span>
                          )}
                          {isWrongChoice && <span className="text-xl font-black shrink-0">❌</span>}
                        </button>
                      );
                    })}
                  </div>

                  {answerStatus === "CORRECT" && (
                    <div className="mt-5 bg-[#90EE90] border-3 border-slate-900 rounded-2xl p-4 flex items-center justify-between font-black text-slate-900 animate-pop-celebrate">
                      <div className="flex items-center gap-2 text-base sm:text-lg">
                        <span>🎉</span>
                        <span>回答正确！获得 +{isRetryAttempt ? 5 : 10} 分，小科学家继续前进！</span>
                      </div>
                      <span className="text-xs sm:text-sm">正在前往下一题...</span>
                    </div>
                  )}

                  {answerStatus === "WRONG" && (
                    <div className="mt-6 bg-[#FFF9DB] border-4 border-slate-900 rounded-3xl p-5 shadow-[0_6px_0_#0f172a] animate-pop-celebrate">
                      <div className="flex items-center gap-2 text-[#FF6347] font-black text-lg mb-2">
                        <span>🤔</span>
                        <span>答错啦！小科学家原地思考，来看看本课科学解析：</span>
                      </div>

                      {/* 错题自动收录提示 */}
                      <div className="bg-[#FFF5F5] border-2 border-red-300 rounded-xl px-3 py-2 text-xs font-bold text-red-950 flex items-center justify-between gap-2 mb-3">
                        <span className="flex items-center gap-1.5">
                          <span>📕</span>
                          <span>本题已自动归纳进<strong>【错题本】</strong>，随时可前往集中特训消灭！</span>
                        </span>
                        <button
                          onClick={() => {
                            soundFX.playClick();
                            setShowWrongQuestionsModal(true);
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white rounded-lg px-2.5 py-1 text-xs font-black shadow-xs shrink-0 cursor-pointer"
                        >
                          查看错题本
                        </button>
                      </div>

                      <div className="bg-[#F0FDF4] border-2 border-slate-900 rounded-xl p-3 font-black text-emerald-900 text-sm sm:text-base mb-2.5">
                        ✅ 正确答案：{currentQ.answer}
                      </div>

                      <p className="text-slate-800 font-bold text-sm sm:text-base leading-relaxed mb-4">
                        📖 <strong>科学解析：</strong>
                        {currentQ.explanation}
                      </p>

                      <button
                        onClick={handleRetryQuestion}
                        className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-6 py-3 font-black text-slate-900 text-base sm:text-lg shadow-[0_5px_0_#0f172a] inline-flex items-center gap-2"
                      >
                        <span>🔄</span>
                        <span>我学会了，再试一次（重试答对 +5分）</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* ==================== 4. 通关页面 ==================== */}
        {screen === "VICTORY" && (
          <div className="w-full max-w-2xl mx-auto bg-white border-4 border-slate-900 rounded-[32px] p-6 sm:p-10 shadow-[0_12px_0_#0f172a] text-center animate-pop-celebrate">
            <div className="text-5xl sm:text-6xl mb-3">🎊🏆🎉</div>
            <div className="flex justify-center my-2">
              <LittleScientistAvatar size={115} mood="excited" />
            </div>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 mt-2 mb-3">
              🌲 恭喜通关全部 24 关森林科学大探险！
            </h1>

            <div
              className="inline-flex items-center gap-2.5 border-4 border-slate-900 rounded-3xl px-7 py-3 font-black text-2xl sm:text-3xl text-slate-900 shadow-[0_6px_0_#0f172a] my-3"
              style={{ backgroundColor: ratingInfo.color }}
            >
              <span>{ratingInfo.badgeIcon}</span>
              <span>荣誉称号：{ratingInfo.title}</span>
            </div>

            <p className="text-slate-700 font-bold text-base sm:text-lg max-w-lg mx-auto mt-2 mb-6">
              {ratingInfo.desc}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
              <div className="bg-[#F0FDF4] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-xs font-extrabold text-slate-600">🏆 最终总分</div>
                <div className="text-2xl sm:text-3xl font-black text-emerald-700 tabular-nums mt-1">
                  {score} <span className="text-base">/ {maxPossibleScore}分</span>
                </div>
              </div>

              <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-xs font-extrabold text-slate-600">📊 综合正确率</div>
                <div className="text-2xl sm:text-3xl font-black text-amber-700 tabular-nums mt-1">
                  {scorePercent}%
                </div>
              </div>

              <div className="bg-[#E0F7FA] border-3 border-slate-900 rounded-2xl p-4 shadow-[0_4px_0_#0f172a]">
                <div className="text-xs font-extrabold text-slate-600">⏱️ 总用时</div>
                <div className="text-2xl sm:text-3xl font-black text-sky-800 tabular-nums mt-1">
                  {formatTimer(elapsedSeconds)}
                </div>
              </div>
            </div>

            {/* 错题复盘与消灭卡片 */}
            <div className="bg-[#FFF5F5] border-3 border-slate-900 rounded-2xl p-4 mb-6 text-left flex flex-wrap items-center justify-between gap-3 shadow-[0_4px_0_#0f172a]">
              <div>
                <div className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2">
                  <span>📕</span>
                  <span>
                    错题收集复盘：共收集 {wrongQuestions.length} 道错题
                    {unmasteredWrongCount > 0
                      ? ` · 尚有 ${unmasteredWrongCount} 道待攻克`
                      : " · 全部错题均已攻克！🎉"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-600 mt-1">
                  {unmasteredWrongCount > 0
                    ? "建议开启【错题集中特训】，将探险中遇到的知识漏洞逐个击破！"
                    : "太棒了！所有错题已经全部攻克掌握，真正的满分科学探险小博士！"}
                </p>
              </div>
              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowWrongQuestionsModal(true);
                }}
                className="btn-cartoon bg-[#FF6347] hover:bg-[#ff4d2e] text-white border-2 border-slate-900 rounded-xl px-5 py-2.5 font-black text-sm whitespace-nowrap shadow-[0_3px_0_#0f172a]"
              >
                {unmasteredWrongCount > 0 ? "🔥 前往消灭错题 ➔" : "📖 查看错题本 ➔"}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={handleRestartGame}
                className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-4 border-slate-900 rounded-2xl px-8 py-4 font-black text-slate-900 text-xl shadow-[0_7px_0_#0f172a] inline-flex items-center gap-2"
              >
                <span>🔄</span>
                <span>重新开始大冒险</span>
              </button>

              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowHandbook(true);
                }}
                className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] border-4 border-slate-900 rounded-2xl px-6 py-4 font-black text-slate-900 text-lg shadow-[0_7px_0_#0f172a] inline-flex items-center gap-2"
              >
                <span>📖</span>
                <span>查阅24课全知识点宝典</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* ==================== 关卡通关庆祝弹窗 ==================== */}
      {showLevelClearModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-4">
          <div className="bg-white border-4 border-slate-900 rounded-[32px] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 text-center shadow-[0_12px_0_#0f172a] animate-pop-celebrate">
            <div className="text-5xl mb-2">⭐⭐⭐</div>
            <div className="inline-block bg-[#90EE90] border-2 border-slate-900 rounded-full px-4 py-1 text-xs font-black text-slate-900 mb-2">
              🎉 第 {activeLesson.id} 关【{activeLesson.plantName}】顺利通关 · 本课全部15题挑战成功！
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-3 flex items-center justify-center gap-2 flex-wrap">
              <span>{activeLesson.icon}</span>
              <span>{activeLesson.lessonTitle}</span>
              <span className="text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg px-2 py-0.5">
                {activeLesson.plantName}
              </span>
            </h3>

            <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl p-4 text-left text-xs sm:text-sm font-bold text-slate-800 leading-relaxed mb-5">
              <div className="font-black text-slate-900 mb-2">📌 本课核心必背要点：</div>
              <ul className="list-disc pl-5 space-y-1">
                {activeLesson.mustMemorize.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
              <div className="mt-3 pt-2 border-t border-amber-300 font-black text-amber-950">
                🌟 速记口诀：{activeLesson.mnemonic}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowLevelClearModal(false);
                  setScreen("MAP");
                }}
                className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] border-3 border-slate-900 rounded-2xl px-5 py-3 font-black text-slate-900 text-base shadow-[0_5px_0_#0f172a]"
              >
                🗺️ 返回地图
              </button>

              {activeLesson.id < 24 && (
                <button
                  onClick={handleNextLevelFromModal}
                  className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-6 py-3 font-black text-slate-900 text-base shadow-[0_5px_0_#0f172a]"
                >
                  🚀 挑战第 {activeLesson.id + 1} 关
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 24课全套知识点宝典弹窗 ==================== */}
      {showHandbook && (
        <div className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white border-4 border-slate-900 rounded-[32px] max-w-4xl w-full max-h-[90vh] flex flex-col p-4 sm:p-6 shadow-[0_12px_0_#0f172a] animate-pop-celebrate">
            <div className="flex items-center justify-between border-b-3 border-slate-900 pb-3 mb-3">
              <div>
                <h2 className="text-lg sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                  <span>📖</span>
                  <span>四年级上册科学 · 24课全部知识点大宝典</span>
                </h2>
                <p className="text-xs font-bold text-slate-500">
                  点击单元筛选，涵盖每课学习目标、知识拆解、实验与避坑口诀！
                </p>
              </div>
              <button
                onClick={() => {
                  soundFX.playClick();
                  setShowHandbook(false);
                }}
                className="btn-cartoon bg-[#FF6347] text-white border-3 border-slate-900 rounded-xl px-3.5 py-1.5 font-black text-sm"
              >
                ✖ 关闭
              </button>
            </div>

            {/* Filter Buttons & Search */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {[
                { id: 0, label: "全部 24 课" },
                { id: 1, label: "🎈 空气 (1-4课)" },
                { id: 2, label: "🍅 植物动物 (5-9课)" },
                { id: 3, label: "🧲 磁电 (10-15课)" },
                { id: 4, label: "🥁 声音 (16-20课)" },
                { id: 5, label: "🎸 小乐器 (21-24课)" }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    soundFX.playClick();
                    setHandbookUnitFilter(tab.id);
                  }}
                  className={`px-3 py-1 rounded-xl text-xs sm:text-sm font-black border-2 border-slate-900 transition-colors ${
                    handbookUnitFilter === tab.id
                      ? "bg-[#FFD700] text-slate-900 shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <input
                type="text"
                placeholder="🔍 搜索课程名或知识点..."
                value={handbookSearchQuery}
                onChange={(e) => setHandbookSearchQuery(e.target.value)}
                className="ml-auto bg-slate-100 border-2 border-slate-900 rounded-xl px-3 py-1 text-xs sm:text-sm font-bold text-slate-900 outline-none w-48"
              />
            </div>

            {/* Lessons List */}
            <div className="overflow-y-auto pr-1 space-y-3.5 flex-1">
              {filteredHandbookLessons.map((lesson) => (
                <div
                  key={lesson.id}
                  className="bg-slate-50 border-3 border-slate-900 rounded-2xl p-4 flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between border-b-2 border-slate-200 pb-2">
                    <h3 className="font-black text-slate-900 text-base sm:text-lg flex items-center gap-2 flex-wrap">
                      <span>{lesson.icon}</span>
                      <span>{lesson.lessonTitle}</span>
                      <span className="text-xs font-black bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-md px-1.5 py-0.5">
                        {lesson.plantName}
                      </span>
                    </h3>
                    <span className="text-xs font-black bg-[#E0F7FA] border border-slate-900 rounded-lg px-2 py-0.5 text-sky-900">
                      {lesson.unitName}
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm font-bold text-slate-800 space-y-2">
                    <div>
                      <strong className="text-slate-900">🎯 学习目标：</strong>
                      {lesson.learningGoals.join("；")}
                    </div>

                    <div>
                      <strong className="text-slate-900">📌 核心知识点：</strong>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-1">
                        {lesson.corePoints.map((cp, idx) => (
                          <div key={idx} className="bg-white border border-slate-300 rounded-xl p-2.5">
                            <strong className="text-emerald-900">{cp.title}</strong>
                            <p className="text-xs mt-1 text-slate-700">{cp.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {lesson.experiments.length > 0 && (
                      <div className="bg-amber-50/70 border border-amber-300 rounded-xl p-2.5">
                        <strong className="text-amber-900">🔬 重点实验探究：</strong>
                        {lesson.experiments.map((e, idx) => (
                          <div key={idx} className="text-xs text-slate-700 mt-1">
                            • <strong>{e.name}</strong>：{e.phenomenon} ➔ <em>{e.conclusion}</em>
                          </div>
                        ))}
                      </div>
                    )}

                    {lesson.misconceptions.length > 0 && (
                      <div className="text-xs text-red-900 bg-red-50 border border-red-300 rounded-xl p-2">
                        <strong>⚠️ 易错提醒：</strong>
                        {lesson.misconceptions.map((m, idx) => (
                          <div key={idx}>正确理解：{m.correct}</div>
                        ))}
                      </div>
                    )}

                    <div className="bg-[#FFF9DB] border-2 border-slate-900 rounded-xl p-2.5 font-black text-amber-950 text-xs sm:text-sm flex items-center justify-between">
                      <span>🌟 速记口诀：{lesson.mnemonic}</span>
                      <button
                        onClick={() => {
                          setShowHandbook(false);
                          handleEnterLevel(lesson);
                        }}
                        className="btn-cartoon bg-[#90EE90] border-2 border-slate-900 rounded-lg px-3 py-1 text-xs font-black text-slate-900"
                      >
                        🚀 挑战本关
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== 错题收集本大弹窗 ==================== */}
      <WrongQuestionsModal
        isOpen={showWrongQuestionsModal}
        onClose={() => setShowWrongQuestionsModal(false)}
        wrongQuestions={wrongQuestions}
        onUpdateWrongQuestion={handleUpdateWrongQuestion}
        onRemoveWrongQuestion={handleRemoveWrongQuestion}
        onClearAllWrongQuestions={handleClearAllWrongQuestions}
        onClearMasteredWrongQuestions={handleClearMasteredWrongQuestions}
        onEnterLessonFromWrongQ={handleEnterLessonFromWrongQ}
      />

      {/* Footer */}
      <footer
        className="relative z-10 text-center py-2 text-xs font-black text-emerald-100/90 drop-shadow-sm w-full max-w-5xl mx-auto px-4"
        style={{ margin: "0 auto" }}
      >
        🌲 童话森林探险模式：涵盖四年级上册全部24课核心知识点 · 24种神奇植物与360道闯关题（每关10选择题+5判断题） · 进度自动实时记忆与续答
      </footer>
    </div>
  );
}

export default App;
