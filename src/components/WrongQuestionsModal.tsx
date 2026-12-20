import React, { useState, useMemo } from "react";
import { WrongQuestionRecord, QuestionType } from "../data/types";
import { soundFX } from "../utils/sound";
import { LittleScientistAvatar } from "./LittleScientistAvatar";

interface WrongQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  wrongQuestions: WrongQuestionRecord[];
  onUpdateWrongQuestion: (id: number, updates: Partial<WrongQuestionRecord>) => void;
  onRemoveWrongQuestion: (id: number) => void;
  onClearAllWrongQuestions: () => void;
  onClearMasteredWrongQuestions: () => void;
  onEnterLessonFromWrongQ?: (lessonId: number) => void;
}

function shuffleOptions<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function WrongQuestionsModal({
  isOpen,
  onClose,
  wrongQuestions,
  onUpdateWrongQuestion,
  onRemoveWrongQuestion,
  onClearAllWrongQuestions,
  onClearMasteredWrongQuestions,
  onEnterLessonFromWrongQ
}: WrongQuestionsModalProps) {
  // Tabs: "LIST" (浏览复盘) or "DRILL" (集中特训消灭)
  const [activeTab, setActiveTab] = useState<"LIST" | "DRILL">("LIST");

  // Filters
  const [selectedUnit, setSelectedUnit] = useState<number>(0); // 0 = all
  const [selectedType, setSelectedType] = useState<"ALL" | QuestionType>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | "UNMASTERED" | "MASTERED">("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [expandAllExplanations, setExpandAllExplanations] = useState<boolean>(true);

  // Single card inline re-practice states: questionId -> { selectedOpt: string, status: "IDLE" | "CORRECT" | "WRONG" }
  const [inlinePracticeState, setInlinePracticeState] = useState<
    Record<number, { selectedOpt: string; status: "IDLE" | "CORRECT" | "WRONG" }>
  >({});

  // Drill Mode State (集中特训消灭)
  const [drillIndex, setDrillIndex] = useState<number>(0);
  const [drillSelectedOpt, setDrillSelectedOpt] = useState<string | null>(null);
  const [drillStatus, setDrillStatus] = useState<"IDLE" | "CORRECT" | "WRONG">("IDLE");
  const [drillShuffledOptions, setDrillShuffledOptions] = useState<string[]>([]);
  const [drillCompleted, setDrillCompleted] = useState<boolean>(false);
  const [drillConqueredCount, setDrillConqueredCount] = useState<number>(0);

  // Unmastered wrong questions
  const unmasteredQuestions = useMemo(
    () => wrongQuestions.filter((q) => !q.mastered),
    [wrongQuestions]
  );
  const masteredQuestions = useMemo(
    () => wrongQuestions.filter((q) => q.mastered),
    [wrongQuestions]
  );

  // Filtered list for review
  const filteredList = useMemo(() => {
    return wrongQuestions.filter((item) => {
      if (selectedUnit !== 0 && item.unitId !== selectedUnit) return false;
      if (selectedType !== "ALL" && item.type !== selectedType) return false;
      if (selectedStatus === "UNMASTERED" && item.mastered) return false;
      if (selectedStatus === "MASTERED" && !item.mastered) return false;

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const inQ = item.question.toLowerCase().includes(query);
        const inExp = item.explanation.toLowerCase().includes(query);
        const inTitle = item.lessonTitle.toLowerCase().includes(query);
        const inKnowledge = item.relatedKnowledge.toLowerCase().includes(query);
        return inQ || inExp || inTitle || inKnowledge;
      }
      return true;
    });
  }, [wrongQuestions, selectedUnit, selectedType, selectedStatus, searchQuery]);

  // Start or reset Drill Mode
  const startDrillMode = () => {
    soundFX.playClick();
    setActiveTab("DRILL");
    setDrillIndex(0);
    setDrillSelectedOpt(null);
    setDrillStatus("IDLE");
    setDrillCompleted(false);
    setDrillConqueredCount(0);

    const targetList = unmasteredQuestions.length > 0 ? unmasteredQuestions : wrongQuestions;
    if (targetList.length > 0) {
      const firstQ = targetList[0];
      setDrillShuffledOptions(
        firstQ.type === "judgment" ? ["正确", "错误"] : shuffleOptions(firstQ.options)
      );
    }
  };

  // Handle drill answer selection
  const handleDrillSelect = (optionText: string) => {
    if (drillStatus !== "IDLE") return;
    const targetList = unmasteredQuestions.length > 0 ? unmasteredQuestions : wrongQuestions;
    const currentQ = targetList[drillIndex];
    if (!currentQ) return;

    setDrillSelectedOpt(optionText);

    if (optionText === currentQ.answer) {
      setDrillStatus("CORRECT");
      soundFX.playCorrect();
      setDrillConqueredCount((prev) => prev + 1);
      // Mark as mastered!
      onUpdateWrongQuestion(currentQ.id, { mastered: true });

      window.setTimeout(() => {
        if (drillIndex + 1 < targetList.length) {
          const nextIndex = drillIndex + 1;
          const nextQ = targetList[nextIndex];
          setDrillIndex(nextIndex);
          setDrillSelectedOpt(null);
          setDrillStatus("IDLE");
          setDrillShuffledOptions(
            nextQ.type === "judgment" ? ["正确", "错误"] : shuffleOptions(nextQ.options)
          );
        } else {
          setDrillCompleted(true);
          soundFX.playVictory();
        }
      }, 1100);
    } else {
      setDrillStatus("WRONG");
      soundFX.playWrong();
      // Record extra wrong count
      onUpdateWrongQuestion(currentQ.id, {
        wrongCount: currentQ.wrongCount + 1,
        lastWrongAt: Date.now(),
        userWrongAnswers: currentQ.userWrongAnswers.includes(optionText)
          ? currentQ.userWrongAnswers
          : [...currentQ.userWrongAnswers, optionText]
      });
    }
  };

  // Inline single card practice selection
  const handleInlineSelect = (q: WrongQuestionRecord, optionText: string) => {
    const isCorrect = optionText === q.answer;
    if (isCorrect) {
      soundFX.playCorrect();
      setInlinePracticeState((prev) => ({
        ...prev,
        [q.id]: { selectedOpt: optionText, status: "CORRECT" }
      }));
      onUpdateWrongQuestion(q.id, { mastered: true });
    } else {
      soundFX.playWrong();
      setInlinePracticeState((prev) => ({
        ...prev,
        [q.id]: { selectedOpt: optionText, status: "WRONG" }
      }));
      onUpdateWrongQuestion(q.id, {
        wrongCount: q.wrongCount + 1,
        lastWrongAt: Date.now(),
        userWrongAnswers: q.userWrongAnswers.includes(optionText)
          ? q.userWrongAnswers
          : [...q.userWrongAnswers, optionText]
      });
    }
  };

  if (!isOpen) return null;

  const totalWrong = wrongQuestions.length;
  const unmasteredCount = unmasteredQuestions.length;
  const masteredCount = masteredQuestions.length;
  const masteryRate = totalWrong > 0 ? Math.round((masteredCount / totalWrong) * 100) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white border-4 border-slate-900 rounded-[32px] max-w-5xl w-full max-h-[92vh] flex flex-col p-4 sm:p-6 shadow-[0_12px_0_#0f172a] animate-pop-celebrate overflow-hidden">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b-3 border-slate-900 pb-3 mb-3">
          <div className="flex items-center gap-3">
            <span className="text-3xl sm:text-4xl select-none">📕</span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  错题收集本 · 集中攻克专区
                </h2>
                <span className="bg-[#FF6347] text-white border-2 border-slate-900 rounded-full px-2.5 py-0.5 text-xs font-black shadow-xs">
                  {unmasteredCount > 0 ? `待消灭 ${unmasteredCount} 题` : "全攻克 🎉"}
                </span>
              </div>
              <p className="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">
                探险闯关中答错的题目均自动汇聚于此，支持解析研读、错因定位与专属错题特训消灭！
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundFX.playClick();
              onClose();
            }}
            className="btn-cartoon bg-[#FF6347] hover:bg-[#ff4d2e] text-white border-3 border-slate-900 rounded-2xl px-4 py-1.5 font-black text-sm shadow-[0_4px_0_#0f172a] shrink-0"
          >
            ✖ 关闭
          </button>
        </div>

        {/* Statistical Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3 text-center">
          <div className="bg-[#FFF5F5] border-2 border-slate-900 rounded-2xl p-2 shadow-xs">
            <div className="text-[11px] font-bold text-slate-600">📌 总收集错题</div>
            <div className="text-xl font-black text-red-600 tabular-nums">
              {totalWrong} <span className="text-xs font-bold text-slate-500">道</span>
            </div>
          </div>

          <div className="bg-[#FFF9DB] border-2 border-slate-900 rounded-2xl p-2 shadow-xs">
            <div className="text-[11px] font-bold text-slate-600">⏳ 待攻克错题</div>
            <div className="text-xl font-black text-amber-700 tabular-nums">
              {unmasteredCount} <span className="text-xs font-bold text-slate-500">道</span>
            </div>
          </div>

          <div className="bg-[#F0FDF4] border-2 border-slate-900 rounded-2xl p-2 shadow-xs">
            <div className="text-[11px] font-bold text-slate-600">🏆 已攻克错题</div>
            <div className="text-xl font-black text-emerald-700 tabular-nums">
              {masteredCount} <span className="text-xs font-bold text-slate-500">道</span>
            </div>
          </div>

          <div className="bg-[#E0F7FA] border-2 border-slate-900 rounded-2xl p-2 shadow-xs">
            <div className="text-[11px] font-bold text-slate-600">🎯 攻克掌握率</div>
            <div className="text-xl font-black text-sky-800 tabular-nums">
              {masteryRate}%
            </div>
          </div>
        </div>

        {/* Tab Switcher & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-slate-200 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundFX.playClick();
                setActiveTab("LIST");
              }}
              className={`btn-cartoon px-4 py-2 rounded-2xl border-3 border-slate-900 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-[0_3px_0_#0f172a] ${
                activeTab === "LIST"
                  ? "bg-[#FFD700] text-slate-900"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <span>📋</span>
              <span>错题归纳复盘 ({filteredList.length})</span>
            </button>

            <button
              onClick={startDrillMode}
              disabled={totalWrong === 0}
              className={`btn-cartoon px-4 py-2 rounded-2xl border-3 border-slate-900 font-black text-xs sm:text-sm flex items-center gap-1.5 shadow-[0_3px_0_#0f172a] ${
                activeTab === "DRILL"
                  ? "bg-[#FF6347] text-white"
                  : totalWrong === 0
                  ? "bg-slate-200 text-slate-400 opacity-60 cursor-not-allowed"
                  : "bg-[#90EE90] hover:bg-[#7ce47c] text-slate-900"
              }`}
            >
              <span>🔥</span>
              <span>开始集中特训 (消灭错题)</span>
            </button>
          </div>

          {activeTab === "LIST" && totalWrong > 0 && (
            <div className="flex items-center gap-2 text-xs flex-wrap">
              <button
                onClick={() => setExpandAllExplanations((prev) => !prev)}
                className="bg-white hover:bg-slate-100 border-2 border-slate-900 rounded-xl px-2.5 py-1 font-bold text-slate-800"
              >
                {expandAllExplanations ? "🔽 折叠解析" : "📖 展开全部解析"}
              </button>

              {masteredCount > 0 && (
                <button
                  onClick={() => {
                    if (window.confirm("确定清除所有已攻克的错题记录吗？")) {
                      onClearMasteredWrongQuestions();
                    }
                  }}
                  className="bg-emerald-100 hover:bg-emerald-200 border-2 border-slate-900 rounded-xl px-2.5 py-1 font-bold text-emerald-950"
                >
                  🧹 清除已攻克 ({masteredCount})
                </button>
              )}

              <button
                onClick={() => {
                  if (window.confirm("确定清空错题本的所有错题记录吗？此操作不可撤销。")) {
                    onClearAllWrongQuestions();
                  }
                }}
                className="bg-red-50 hover:bg-red-100 border-2 border-slate-900 rounded-xl px-2.5 py-1 font-bold text-red-700"
              >
                🗑️ 清空错题本
              </button>
            </div>
          )}
        </div>

        {/* ===================== TAB 1: 错题归纳列表 ===================== */}
        {activeTab === "LIST" && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Filter Controls */}
            {totalWrong > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-3 bg-slate-50 border-2 border-slate-900 rounded-2xl p-2.5">
                {/* Unit Filter */}
                <div className="flex items-center gap-1 overflow-x-auto text-xs font-black">
                  {[
                    { id: 0, label: "全部单元" },
                    { id: 1, label: "🎈 空气" },
                    { id: 2, label: "🍅 动植物" },
                    { id: 3, label: "🧲 磁电" },
                    { id: 4, label: "🥁 声音" },
                    { id: 5, label: "🎸 小乐器" }
                  ].map((unit) => (
                    <button
                      key={unit.id}
                      onClick={() => {
                        soundFX.playClick();
                        setSelectedUnit(unit.id);
                      }}
                      className={`px-2.5 py-1 rounded-xl border border-slate-900 transition-colors shrink-0 ${
                        selectedUnit === unit.id
                          ? "bg-[#FFD700] text-slate-900 shadow-xs"
                          : "bg-white text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {unit.label}
                    </button>
                  ))}
                </div>

                {/* Question Type Filter */}
                <div className="flex items-center gap-1 text-xs font-black">
                  <span className="text-slate-400">|</span>
                  <button
                    onClick={() => setSelectedType("ALL")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedType === "ALL" ? "bg-sky-200 text-sky-950" : "bg-white text-slate-700"
                    }`}
                  >
                    全部题型
                  </button>
                  <button
                    onClick={() => setSelectedType("choice")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedType === "choice" ? "bg-sky-200 text-sky-950" : "bg-white text-slate-700"
                    }`}
                  >
                    📝 选择题
                  </button>
                  <button
                    onClick={() => setSelectedType("judgment")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedType === "judgment" ? "bg-sky-200 text-sky-950" : "bg-white text-slate-700"
                    }`}
                  >
                    ⚖️ 判断题
                  </button>
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-1 text-xs font-black">
                  <span className="text-slate-400">|</span>
                  <button
                    onClick={() => setSelectedStatus("ALL")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedStatus === "ALL" ? "bg-amber-200 text-amber-950" : "bg-white text-slate-700"
                    }`}
                  >
                    全部状态
                  </button>
                  <button
                    onClick={() => setSelectedStatus("UNMASTERED")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedStatus === "UNMASTERED" ? "bg-amber-200 text-amber-950" : "bg-white text-slate-700"
                    }`}
                  >
                    ⚠️ 待攻克
                  </button>
                  <button
                    onClick={() => setSelectedStatus("MASTERED")}
                    className={`px-2 py-1 rounded-xl border border-slate-900 ${
                      selectedStatus === "MASTERED" ? "bg-emerald-200 text-emerald-950" : "bg-white text-slate-700"
                    }`}
                  >
                    🏆 已攻克
                  </button>
                </div>

                {/* Search */}
                <input
                  type="text"
                  placeholder="🔍 搜索错题内容或考点..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="ml-auto bg-white border border-slate-900 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-900 outline-none w-44"
                />
              </div>
            )}

            {/* List Content */}
            <div className="flex-1 overflow-y-auto pr-1 space-y-3.5">
              {totalWrong === 0 ? (
                /* Empty State */
                <div className="bg-[#F0FDF4] border-3 border-dashed border-emerald-400 rounded-3xl p-8 sm:p-12 text-center flex flex-col items-center justify-center my-6">
                  <div className="text-5xl sm:text-6xl mb-3">🎉🌟✨</div>
                  <LittleScientistAvatar size={90} mood="excited" />
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-4 mb-2">
                    太棒啦！错题本空空如也，暂无错题收集！
                  </h3>
                  <p className="text-slate-600 font-bold text-sm sm:text-base max-w-md mx-auto mb-5 leading-relaxed">
                    在科学探险闯关过程中，凡是你答错的题目都会自动收集在这里，包含题目、你做错的选项、权威科学解析和原位强化训练！
                  </p>
                  <button
                    onClick={() => {
                      soundFX.playClick();
                      onClose();
                    }}
                    className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-6 py-2.5 font-black text-slate-900 text-sm shadow-[0_4px_0_#0f172a]"
                  >
                    🗺️ 前往探险闯关答题
                  </button>
                </div>
              ) : filteredList.length === 0 ? (
                /* Filter Result Empty */
                <div className="bg-slate-50 border-2 border-slate-300 rounded-2xl p-8 text-center text-slate-500 font-bold">
                  🔍 没有找到符合当前筛选条件的错题，请尝试切换单元或清空搜索词。
                </div>
              ) : (
                /* Wrong Questions Cards */
                filteredList.map((item, idx) => {
                  const inlineState = inlinePracticeState[item.id] || { selectedOpt: "", status: "IDLE" };
                  const isCurrentCorrect = inlineState.status === "CORRECT";
                  const isCurrentWrong = inlineState.status === "WRONG";

                  return (
                    <div
                      key={item.id}
                      className={`border-3 border-slate-900 rounded-2xl p-4 sm:p-5 transition-all shadow-[0_4px_0_#0f172a] ${
                        item.mastered ? "bg-[#F0FDF4]/90" : "bg-white"
                      }`}
                    >
                      {/* Top Badges */}
                      <div className="flex items-center justify-between gap-2 flex-wrap mb-2.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="bg-[#E0F7FA] border border-slate-900 rounded-xl px-2.5 py-0.5 text-xs font-black text-sky-950 flex items-center gap-1">
                            <span>{item.lessonIcon || "🌲"}</span>
                            {item.plantName && (
                              <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 rounded px-1 text-[10px]">
                                {item.plantName}
                              </span>
                            )}
                            <span>第 {item.lessonId} 课 · {item.lessonTitle}</span>
                          </span>

                          <span
                            className={`border border-slate-900 rounded-xl px-2 py-0.5 text-xs font-black ${
                              item.type === "judgment"
                                ? "bg-[#FFF9DB] text-amber-900"
                                : "bg-indigo-100 text-indigo-900"
                            }`}
                          >
                            {item.type === "judgment" ? "⚖️ 判断题" : "📝 单选题"}
                          </span>

                          <span className="bg-red-100 border border-red-400 rounded-xl px-2 py-0.5 text-xs font-black text-red-800">
                            ⚠️ 累计答错 {item.wrongCount} 次
                          </span>

                          {item.mastered ? (
                            <span className="bg-emerald-200 border border-emerald-600 rounded-xl px-2.5 py-0.5 text-xs font-black text-emerald-950 flex items-center gap-1">
                              <span>✅</span>
                              <span>已攻克掌握</span>
                            </span>
                          ) : (
                            <span className="bg-amber-100 border border-amber-500 rounded-xl px-2 py-0.5 text-xs font-black text-amber-900">
                              ⏳ 待巩固消灭
                            </span>
                          )}
                        </div>

                        {/* Top-right card actions */}
                        <div className="flex items-center gap-1.5 text-xs">
                          {onEnterLessonFromWrongQ && (
                            <button
                              onClick={() => {
                                soundFX.playClick();
                                onClose();
                                onEnterLessonFromWrongQ(item.lessonId);
                              }}
                              className="bg-sky-100 hover:bg-sky-200 border border-slate-900 rounded-lg px-2 py-0.5 font-bold text-sky-950"
                            >
                              🚀 前往本关
                            </button>
                          )}

                          <button
                            onClick={() => {
                              soundFX.playClick();
                              onUpdateWrongQuestion(item.id, { mastered: !item.mastered });
                            }}
                            className={`border border-slate-900 rounded-lg px-2 py-0.5 font-bold ${
                              item.mastered
                                ? "bg-amber-100 hover:bg-amber-200 text-amber-950"
                                : "bg-emerald-100 hover:bg-emerald-200 text-emerald-950"
                            }`}
                          >
                            {item.mastered ? "🔄 设为待练" : "✅ 标为已掌握"}
                          </button>

                          <button
                            onClick={() => {
                              soundFX.playClick();
                              onRemoveWrongQuestion(item.id);
                            }}
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-300 rounded-lg px-1.5 py-0.5 font-bold"
                            title="移出错题本"
                          >
                            🗑️ 移除
                          </button>
                        </div>
                      </div>

                      {/* Question Content */}
                      <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug mb-3">
                        <span className="text-slate-400 font-extrabold mr-1.5">#{idx + 1}</span>
                        {item.question}
                      </h4>

                      {/* User's Wrong Selections History */}
                      {item.userWrongAnswers && item.userWrongAnswers.length > 0 && (
                        <div className="bg-[#FFF5F5] border border-red-300 rounded-xl px-3 py-1.5 mb-3 text-xs font-bold text-red-900 flex items-center gap-1.5 flex-wrap">
                          <span className="font-black">❌ 历史答错选择：</span>
                          {item.userWrongAnswers.map((wOpt, wIdx) => (
                            <span
                              key={wIdx}
                              className="bg-white border border-red-200 rounded-md px-1.5 py-0.5 text-red-700"
                            >
                              {wOpt}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Interactive Re-practice Options or Display */}
                      <div className="mb-3 space-y-2">
                        <div className="text-xs font-black text-slate-500 flex items-center justify-between">
                          <span>🎯 原位重做测试（点击选项直接检验是否掌握）：</span>
                          {isCurrentCorrect && (
                            <span className="text-emerald-700 font-black animate-pop-celebrate">
                              🎉 回答正确！已攻克此题！
                            </span>
                          )}
                          {isCurrentWrong && (
                            <span className="text-red-600 font-black animate-pop-celebrate">
                              🤔 还是选错啦，请查看下方解析！
                            </span>
                          )}
                        </div>

                        <div className={item.type === "judgment" ? "grid grid-cols-2 gap-2" : "grid grid-cols-1 sm:grid-cols-2 gap-2"}>
                          {(item.type === "judgment" ? ["正确", "错误"] : item.options).map((opt, oIdx) => {
                            const isChosen = inlineState.selectedOpt === opt;
                            const isAnswerCorrect = opt === item.answer;

                            let btnStyle = "bg-slate-50 hover:bg-slate-100 border-slate-300 text-slate-800";
                            if (inlineState.status !== "IDLE") {
                              if (isAnswerCorrect) {
                                btnStyle = "bg-[#90EE90] border-emerald-600 text-slate-900 font-black";
                              } else if (isChosen && !isAnswerCorrect) {
                                btnStyle = "bg-[#FF6347] border-red-600 text-white font-black";
                              }
                            } else if (opt === item.answer && expandAllExplanations) {
                              btnStyle = "bg-emerald-50/70 border-emerald-300 text-emerald-950 font-bold";
                            }

                            return (
                              <button
                                key={oIdx}
                                onClick={() => handleInlineSelect(item, opt)}
                                className={`text-left text-xs sm:text-sm p-2.5 rounded-xl border-2 transition-all flex items-center justify-between gap-2 cursor-pointer ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {inlineState.status !== "IDLE" && isAnswerCorrect && <span>✅ 正确</span>}
                                {inlineState.status !== "IDLE" && isChosen && !isAnswerCorrect && <span>❌ 错选</span>}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Explanation & Knowledge Point */}
                      {expandAllExplanations && (
                        <div className="bg-[#FFF9DB] border-2 border-slate-900 rounded-xl p-3 text-xs sm:text-sm text-slate-800 space-y-1.5 animate-pop-celebrate">
                          <div className="font-black text-emerald-950 flex items-center gap-1">
                            <span>✅ 正确答案：</span>
                            <span className="bg-emerald-200 border border-emerald-500 rounded-md px-2 py-0.5">
                              {item.answer}
                            </span>
                          </div>
                          <div>
                            <strong className="text-slate-900">📖 科学深度解析：</strong>
                            <span>{item.explanation}</span>
                          </div>
                          <div className="text-slate-600 pt-1 border-t border-amber-200">
                            <strong>💡 核心知识考点：</strong>
                            <span>{item.relatedKnowledge}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ===================== TAB 2: 集中特训消灭模式 ===================== */}
        {activeTab === "DRILL" && (
          <div className="flex flex-col flex-1 overflow-y-auto">
            {totalWrong === 0 ? (
              <div className="text-center p-8">
                <div className="text-5xl mb-3">🌟</div>
                <h3 className="text-xl font-black">错题本目前没有错题！</h3>
              </div>
            ) : drillCompleted ? (
              /* Drill Finish Victory View */
              <div className="bg-[#F0FDF4] border-4 border-slate-900 rounded-3xl p-6 sm:p-10 text-center my-auto shadow-[0_8px_0_#0f172a] animate-pop-celebrate">
                <div className="text-5xl sm:text-6xl mb-3">🎊🏆🎈</div>
                <LittleScientistAvatar size={105} mood="excited" />
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mt-4 mb-2">
                  错题集中特训圆满完成！
                </h3>
                <p className="text-slate-700 font-bold text-base max-w-md mx-auto mb-6">
                  本次特训中，你成功消灭攻克了{" "}
                  <strong className="text-emerald-700 text-xl">{drillConqueredCount}</strong>{" "}
                  道错题！坚持复盘，科学小博士的荣誉属于你！
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={() => {
                      soundFX.playClick();
                      setActiveTab("LIST");
                    }}
                    className="btn-cartoon bg-[#87CEEB] hover:bg-[#6ec3e8] border-3 border-slate-900 rounded-2xl px-6 py-3 font-black text-slate-900 text-sm shadow-[0_4px_0_#0f172a]"
                  >
                    📋 返回错题归纳列表
                  </button>

                  <button
                    onClick={startDrillMode}
                    className="btn-cartoon bg-[#FFD700] hover:bg-[#ffe033] border-3 border-slate-900 rounded-2xl px-6 py-3 font-black text-slate-900 text-sm shadow-[0_4px_0_#0f172a]"
                  >
                    🔄 再来一轮集中特训
                  </button>

                  <button
                    onClick={() => {
                      soundFX.playClick();
                      onClose();
                    }}
                    className="btn-cartoon bg-[#90EE90] hover:bg-[#7ce47c] border-3 border-slate-900 rounded-2xl px-6 py-3 font-black text-slate-900 text-sm shadow-[0_4px_0_#0f172a]"
                  >
                    🗺️ 前往探险地图继续闯关
                  </button>
                </div>
              </div>
            ) : (
              /* Drill In-Progress View */
              (() => {
                const targetList = unmasteredQuestions.length > 0 ? unmasteredQuestions : wrongQuestions;
                const drillQ = targetList[drillIndex];
                if (!drillQ) return null;

                const drillProgressPct = Math.round(((drillIndex + 1) / targetList.length) * 100);

                return (
                  <div className="max-w-2xl w-full mx-auto my-auto flex flex-col gap-4 animate-pop-celebrate">
                    {/* Drill Progress Bar */}
                    <div className="bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl p-3 flex items-center justify-between text-xs sm:text-sm font-black text-slate-800">
                      <span>
                        🔥 错题特训进行中：第 <strong>{drillIndex + 1}</strong> / {targetList.length} 题
                      </span>
                      <span>已消灭: {drillConqueredCount} 题 ({drillProgressPct}%)</span>
                    </div>

                    <div className="w-full bg-slate-200 border-2 border-slate-900 rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-[#90EE90] h-full transition-all duration-300"
                        style={{ width: `${drillProgressPct}%` }}
                      />
                    </div>

                    {/* Question Card */}
                    <div className="bg-white border-4 border-slate-900 rounded-3xl p-5 sm:p-7 shadow-[0_8px_0_#0f172a]">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="bg-[#E0F7FA] border border-slate-900 rounded-xl px-2.5 py-1 text-xs font-black text-sky-950 flex items-center gap-1">
                          <span>{drillQ.lessonIcon || "🌲"}</span>
                          {drillQ.plantName && (
                            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 rounded px-1 text-[10px]">
                              {drillQ.plantName}
                            </span>
                          )}
                          <span>第 {drillQ.lessonId} 课 · {drillQ.lessonTitle}</span>
                        </span>
                        <span className="bg-red-100 border border-red-400 rounded-xl px-2 py-0.5 text-xs font-black text-red-800">
                          原错 {drillQ.wrongCount} 次
                        </span>
                      </div>

                      <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug mb-5">
                        {drillQ.question}
                      </h3>

                      <div className={drillQ.type === "judgment" ? "grid grid-cols-2 gap-3" : "flex flex-col gap-2.5"}>
                        {drillShuffledOptions.map((optText, oIdx) => {
                          const letters = ["A", "B", "C", "D"];
                          const isSelected = drillSelectedOpt === optText;
                          const isCorrect = drillStatus === "CORRECT" && isSelected;
                          const isWrong = drillStatus === "WRONG" && isSelected;

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleDrillSelect(optText)}
                              disabled={drillStatus !== "IDLE"}
                              className={`btn-cartoon w-full text-left border-3 border-slate-900 rounded-2xl p-3.5 flex items-center gap-3 shadow-[0_4px_0_#0f172a] transition-all ${
                                isCorrect
                                  ? "bg-[#90EE90] text-slate-900 font-black animate-flash-green"
                                  : isWrong
                                  ? "bg-[#FF6347] text-white font-black animate-shake-red"
                                  : "bg-slate-50 hover:bg-[#E0F7FA] text-slate-900 font-bold"
                              }`}
                            >
                              <span
                                className={`w-8 h-8 rounded-xl border-2 border-slate-900 flex items-center justify-center font-black text-sm shrink-0 ${
                                  isWrong
                                    ? "bg-white text-red-600"
                                    : isCorrect
                                    ? "bg-white text-emerald-700"
                                    : "bg-[#FFD700] text-slate-900"
                                }`}
                              >
                                {drillQ.type === "judgment"
                                  ? optText === "正确"
                                    ? "✅"
                                    : "❌"
                                  : letters[oIdx]}
                              </span>
                              <span className="text-sm sm:text-base flex-1">{optText}</span>
                              {isCorrect && <span>✅ 攻克!</span>}
                              {isWrong && <span>❌ 再看解析</span>}
                            </button>
                          );
                        })}
                      </div>

                      {drillStatus === "CORRECT" && (
                        <div className="mt-4 bg-[#90EE90] border-3 border-slate-900 rounded-2xl p-3 text-slate-900 font-black text-sm flex items-center justify-between animate-pop-celebrate">
                          <span>🎉 太棒了！回答正确，该错题已成功攻克标记为已掌握！</span>
                          <span>前往下一题 ➔</span>
                        </div>
                      )}

                      {drillStatus === "WRONG" && (
                        <div className="mt-4 bg-[#FFF9DB] border-3 border-slate-900 rounded-2xl p-4 animate-pop-celebrate">
                          <div className="text-red-600 font-black text-sm mb-1.5 flex items-center gap-1.5">
                            <span>🤔 仍未答对，来看看标准答案与解析：</span>
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800 mb-2">
                            ✅ <strong>标准答案：</strong>{drillQ.answer}
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-700 mb-3">
                            📖 <strong>科学解析：</strong>{drillQ.explanation}
                          </div>
                          <button
                            onClick={() => {
                              soundFX.playClick();
                              setDrillStatus("IDLE");
                              setDrillSelectedOpt(null);
                            }}
                            className="btn-cartoon bg-[#FFD700] border-2 border-slate-900 rounded-xl px-4 py-1.5 text-xs font-black text-slate-900 shadow-xs"
                          >
                            🔄 我明白了，重新选一次
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        )}
      </div>
    </div>
  );
}
