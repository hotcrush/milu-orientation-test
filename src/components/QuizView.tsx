import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle,
  GridFour,
  Keyboard,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { DIMENSION_META, LIKERT_OPTIONS } from '../data/questions';
import type { AnswersMap, LikertValue, Question } from '../types/assessment';

interface QuizViewProps {
  questions: Question[];
  currentIndex: number;
  answers: AnswersMap;
  onSelectAnswer: (questionId: string, value: LikertValue) => void;
  onChangeIndex: (index: number) => void;
  onSubmit: () => void;
}

export function QuizView({
  questions,
  currentIndex,
  answers,
  onSelectAnswer,
  onChangeIndex,
  onSubmit,
}: QuizViewProps) {
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [showOverview, setShowOverview] = useState(false);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [unansweredWarning, setUnansweredWarning] = useState(false);
  const timerRef = useRef<number | null>(null);

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const totalCount = questions.length;
  const progressPercent = Math.round((answeredCount / totalCount) * 100);
  const currentValue = answers[currentQuestion.id];
  const allAnswered = answeredCount === totalCount;
  const isLast = currentIndex === totalCount - 1;
  const dimMeta = DIMENSION_META[currentQuestion.dimension];

  const clearPendingAdvance = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearPendingAdvance();
  }, []);

  const goTo = (nextIdx: number) => {
    clearPendingAdvance();
    if (nextIdx < 0 || nextIdx >= totalCount) return;
    setDirection(nextIdx >= currentIndex ? 1 : -1);
    setUnansweredWarning(false);
    onChangeIndex(nextIdx);
  };

  const handleChoose = (val: LikertValue) => {
    clearPendingAdvance();
    setUnansweredWarning(false);
    onSelectAnswer(currentQuestion.id, val);

    if (autoAdvance && !isLast) {
      timerRef.current = window.setTimeout(() => {
        setDirection(1);
        onChangeIndex(currentIndex + 1);
      }, 220);
    }
  };

  const handleTrySubmit = () => {
    if (!allAnswered) {
      setUnansweredWarning(true);
      const firstMissing = questions.findIndex((q) => answers[q.id] === undefined);
      if (firstMissing !== -1) {
        goTo(firstMissing);
      }
      return;
    }
    onSubmit();
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showOverview) {
        if (e.key === 'Escape') setShowOverview(false);
        return;
      }
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        handleChoose(Number(e.key) as LikertValue);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goTo(currentIndex - 1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goTo(currentIndex + 1);
      } else if (e.key === 'Enter' && allAnswered && isLast) {
        e.preventDefault();
        onSubmit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      {/* Top Progress & Controls */}
      <div className="mb-6">
        <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 font-medium text-[#F7C5D3]">
              {dimMeta.shortLabel}
            </span>
            <span className="rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-3 py-1 text-[#C4A6B1]">
              {currentQuestion.sceneTag}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="tabular-nums font-semibold text-[#FDF6F8]">
              已答 {answeredCount}/{totalCount}
              <span className="ml-1.5 font-normal text-[#BDA0AA]">({progressPercent}%)</span>
            </span>
            <button
              type="button"
              onClick={() => setShowOverview(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-3 py-1 text-xs font-medium text-[#FDF6F8] transition hover:border-[#D4456E]/50 hover:bg-[#D4456E]/15 active:scale-[0.98]"
            >
              <GridFour size={14} weight="bold" className="text-[#E56389]" />
              <span>答题卡</span>
            </button>
          </div>
        </div>

        {/* Candlelight Crimson Progress Bar */}
        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9B224A] via-[#D4456E] to-[#F289A7] shadow-[0_0_16px_rgba(229,99,137,0.65)] transition-all duration-300 ease-out"
            style={{
              width: `${Math.max(progressPercent, Math.round(((currentIndex + 1) / totalCount) * 100) * 0.15)}%`,
            }}
          />
        </div>
      </div>

      {/* Velvet Question Card */}
      <div className="velvet-card overflow-hidden rounded-3xl">
        <div className="p-6 sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, x: direction * 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -20 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex items-center justify-between">
                <span className="tabular-nums text-xs font-medium tracking-[0.18em] text-[#B89BA5]">
                  QUESTION {String(currentIndex + 1).padStart(2, '0')} / {totalCount}
                </span>
                {currentValue !== undefined && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#F289A7]">
                    <CheckCircle size={14} weight="fill" />
                    已落定
                  </span>
                )}
              </div>

              <h2 className="font-editorial mt-4 text-xl font-medium leading-relaxed text-[#FDF6F8] sm:text-2xl sm:leading-[1.55]">
                {currentQuestion.text}
              </h2>

              {currentQuestion.hint && (
                <p className="mt-3.5 rounded-xl border border-[#F5D6DF]/10 bg-white/[0.04] px-3.5 py-2 text-xs text-[#C4A6B1]">
                  注：{currentQuestion.hint}
                </p>
              )}

              {/* 5-point Likert Options */}
              <div className="mt-7 space-y-2.5" role="radiogroup" aria-label="态度选项">
                {LIKERT_OPTIONS.map((option) => {
                  const selected = currentValue === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleChoose(option.value)}
                      className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition duration-200 active:scale-[0.99] sm:px-5 sm:py-4 ${
                        selected
                          ? 'border-[#E56389] bg-gradient-to-r from-[#D4456E]/35 via-[#9B224A]/35 to-[#6E1836]/30 text-[#FDF6F8] shadow-[0_8px_28px_rgba(212,69,110,0.28)]'
                          : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#EAD6DC] hover:border-[#D4456E]/50 hover:bg-[#D4456E]/10'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition ${
                            selected
                              ? 'bg-[#D4456E] text-white shadow-[0_0_12px_rgba(212,69,110,0.6)]'
                              : 'border border-[#F5D6DF]/16 bg-white/[0.05] text-[#C4A6B1] group-hover:border-[#E56389]/50 group-hover:text-[#F5D6DF]'
                          }`}
                        >
                          {option.value}
                        </span>
                        <span className="text-sm font-medium sm:text-base">{option.label}</span>
                      </div>

                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition ${
                          selected
                            ? 'border-[#F5D6DF] bg-[#E56389] text-white'
                            : 'border-[#F5D6DF]/25 bg-transparent group-hover:border-[#E56389]/60'
                        }`}
                      >
                        {selected && <Check size={12} weight="bold" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 bg-black/20 px-6 py-4 sm:px-9">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => goTo(currentIndex - 1)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-4 py-2 text-sm font-medium text-[#FDF6F8] transition hover:border-[#D4456E]/50 hover:bg-[#D4456E]/15 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ArrowLeft size={16} weight="bold" />
            <span>上一题</span>
          </button>

          <label className="order-3 flex w-full cursor-pointer items-center justify-center gap-2 border-t border-[#F5D6DF]/10 pt-3 text-xs text-[#C4A6B1] sm:order-none sm:w-auto sm:border-none sm:pt-0">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="h-4 w-4 rounded border-[#F5D6DF]/30 bg-transparent accent-[#D4456E]"
            />
            <span>选择后自动下一题</span>
          </label>

          {allAnswered || isLast ? (
            <button
              type="button"
              onClick={handleTrySubmit}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
                allAnswered
                  ? 'velvet-glow-btn text-white'
                  : 'border border-[#E56389]/50 bg-[#D4456E]/20 text-[#F8CFD9] hover:bg-[#D4456E]/30'
              }`}
            >
              <span>{allAnswered ? '揭晓完整私密报告' : '定位未答题目'}</span>
              <ArrowRight size={16} weight="bold" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => goTo(currentIndex + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-4 py-2 text-sm font-medium text-[#FDF6F8] transition hover:border-[#D4456E]/50 hover:bg-[#D4456E]/15 active:scale-[0.98]"
            >
              <span>下一题</span>
              <ArrowRight size={16} weight="bold" />
            </button>
          )}
        </div>
      </div>

      {unansweredWarning && (
        <p className="mt-3 text-center text-xs font-medium text-[#F59BB4]">
          还有 {totalCount - answeredCount} 道题目未作答，已为你定位到第一道未答题。
        </p>
      )}

      <div className="mt-5 hidden items-center justify-center gap-2 text-xs text-[#9E828C] sm:flex">
        <Keyboard size={15} weight="duotone" />
        <span>键盘快捷键：数字键 1–5 选择，方向键 ← / → 切题</span>
      </div>

      {/* Question Overview Modal (Bottom sheet on mobile, centered dialog on desktop) */}
      <AnimatePresence>
        {showOverview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={() => setShowOverview(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="全部题目答题卡"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="velvet-card safe-pb max-h-[84dvh] w-full max-w-lg overflow-hidden rounded-t-3xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between border-b border-[#F5D6DF]/10 px-6 py-4">
                <div>
                  <h3 className="text-base font-semibold text-[#FDF6F8]">全部题目答题卡</h3>
                  <p className="tabular-nums text-xs text-[#BDA0AA]">
                    已完成 {answeredCount} / {totalCount} 题，点击题号可随时回看修改
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOverview(false)}
                  className="rounded-lg p-1.5 text-[#C4A6B1] hover:bg-white/10 hover:text-white"
                  aria-label="关闭答题卡"
                >
                  <X size={18} weight="bold" />
                </button>
              </div>

              <div className="grid max-h-[55dvh] grid-cols-6 gap-2 overflow-y-auto p-5 sm:grid-cols-7">
                {questions.map((q, idx) => {
                  const isAnswered = answers[q.id] !== undefined;
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        goTo(idx);
                        setShowOverview(false);
                      }}
                      className={`tabular-nums flex h-10 items-center justify-center rounded-xl text-xs font-semibold transition ${
                        isCurrent
                          ? 'bg-[#D4456E] text-white ring-2 ring-[#F5D6DF]/70 ring-offset-2 ring-offset-[#160F14]'
                          : isAnswered
                            ? 'border border-[#D4456E]/40 bg-[#D4456E]/20 text-[#F7C5D3] hover:bg-[#D4456E]/30'
                            : 'border border-[#F5D6DF]/12 bg-white/[0.03] text-[#9E828C] hover:border-[#D4456E]/40 hover:text-[#FDF6F8]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-[#F5D6DF]/10 bg-black/25 px-6 py-3.5">
                <div className="flex items-center gap-4 text-xs text-[#BDA0AA]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-[#D4456E]/35 ring-1 ring-[#D4456E]/60" />
                    已答
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded bg-white/5 ring-1 ring-[#F5D6DF]/20" />
                    未答
                  </span>
                </div>
                {allAnswered && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowOverview(false);
                      onSubmit();
                    }}
                    className="velvet-glow-btn rounded-full px-4 py-2 text-xs font-semibold text-white"
                  >
                    立即揭晓报告
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
