import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  GridFour,
  ImageSquare,
  Play,
  Sparkle,
  StarFour,
  X,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculateFactor23Report,
  FACTOR_LIST,
  getFactor23Questions,
  type Factor23Report,
  type FactorCode,
} from '../../data/factor23Module';
import { LIKERT_OPTIONS } from '../../data/questions';
import type { LikertValue } from '../../types/assessment';
import {
  buildP2PChallengeUrl,
  encodeFactor23P2PToken,
  summarizeTopFactors,
  type P2PFactor23Payload,
} from '../../utils/p2pShare';
import { generateFactor23ViralPoster } from '../../utils/viralPosters';
import { ViralShareModal } from '../ViralShareModal';
import { DualRadar23Card } from './DualRadar23Card';
import { Radar23Chart } from './Radar23Chart';

interface Factor23ModuleViewProps {
  initialReport?: Factor23Report | null;
  incomingPartner?: P2PFactor23Payload | null;
  isFullUnlocked: boolean;
  isCoupleUnlocked: boolean;
  onRequestUnlock: (scope: 'factor23' | 'couple', reason: string) => void;
  onSetPartner?: (partner: P2PFactor23Payload) => void;
  onCompleteReport: (report: Factor23Report) => void;
  onBackToHub: () => void;
}

const F23_DRAFT_KEY = 'milu_factor23_draft_v1';

interface Factor23Draft {
  mode: 'full69' | 'quick23';
  currentIdx: number;
  answers: Record<string, LikertValue>;
}

function loadF23Draft(): Factor23Draft | null {
  try {
    const raw = localStorage.getItem(F23_DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Factor23Draft;
    return parsed && parsed.answers ? parsed : null;
  } catch {
    return null;
  }
}

export function Factor23ModuleView({
  initialReport,
  incomingPartner = null,
  isFullUnlocked,
  isCoupleUnlocked,
  onRequestUnlock,
  onSetPartner,
  onCompleteReport,
  onBackToHub,
}: Factor23ModuleViewProps) {
  const [localPartner, setLocalPartner] = useState<P2PFactor23Payload | null>(incomingPartner);
  useEffect(() => {
    if (incomingPartner) setLocalPartner(incomingPartner);
  }, [incomingPartner]);
  const activePartner = incomingPartner ?? localPartner;
  const handleSetPartner = (p: P2PFactor23Payload) => {
    setLocalPartner(p);
    onSetPartner?.(p);
  };
  const [stage, setStage] = useState<'intro' | 'quiz' | 'report'>(
    initialReport ? 'report' : 'intro'
  );
  const [mode, setMode] = useState<'full69' | 'quick23'>('full69');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LikertValue>>({});
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [showCard, setShowCard] = useState(false);
  const [report, setReport] = useState<Factor23Report | null>(initialReport ?? null);
  const [selectedCode, setSelectedCode] = useState<FactorCode | null>(null);
  const [sortByScore, setSortByScore] = useState(false);
  const [copied, setCopied] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [draft, setDraft] = useState<Factor23Draft | null>(() => loadF23Draft());
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      setStage('report');
    }
  }, [initialReport]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (stage !== 'quiz') return;
    const next: Factor23Draft = { mode, currentIdx, answers };
    try {
      localStorage.setItem(F23_DRAFT_KEY, JSON.stringify(next));
      setDraft(next);
    } catch {
      // Ignore
    }
  }, [stage, mode, currentIdx, answers]);

  const questions = getFactor23Questions(mode);
  const total = questions.length;
  const currentQ = questions[Math.min(currentIdx, total - 1)];
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === total;
  const progressPct = Math.round((answeredCount / total) * 100);

  const handleChoose = (val: LikertValue) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
    if (autoAdvance && currentIdx < total - 1) {
      timerRef.current = window.setTimeout(() => {
        setCurrentIdx((i) => Math.min(total - 1, i + 1));
      }, 190);
    }
  };

  useEffect(() => {
    if (stage !== 'quiz') return;
    const onKey = (e: KeyboardEvent) => {
      if (showCard) {
        if (e.key === 'Escape') setShowCard(false);
        return;
      }
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        handleChoose(Number(e.key) as LikertValue);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurrentIdx((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurrentIdx((i) => Math.min(total - 1, i + 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleSubmit = () => {
    if (!allAnswered) {
      const missing = questions.findIndex((q) => answers[q.id] === undefined);
      if (missing !== -1) setCurrentIdx(missing);
      return;
    }
    const nextReport = calculateFactor23Report(mode, answers);
    try {
      localStorage.removeItem(F23_DRAFT_KEY);
    } catch {
      // Ignore
    }
    setDraft(null);
    setReport(nextReport);
    setSelectedCode(nextReport.topFactors[0]?.code ?? null);
    onCompleteReport(nextReport);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartFresh = (targetMode: 'full69' | 'quick23') => {
    if (targetMode === 'full69' && !isFullUnlocked) {
      onRequestUnlock(
        'factor23',
        'A–W 23 维 69 题完整版需解锁单项（¥9.9）或全站 Pro（¥19.9）；23 题极速版可免费直接体验。'
      );
      return;
    }
    setMode(targetMode);
    setAnswers({});
    setCurrentIdx(0);
    setReport(null);
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResumeDraft = () => {
    if (!draft) return;
    setMode(draft.mode);
    setAnswers(draft.answers);
    const qs = getFactor23Questions(draft.mode);
    setCurrentIdx(Math.min(draft.currentIdx, qs.length - 1));
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderViralPoster = useCallback(
    (params: {
      format: 'xhs_34' | 'douyin_916' | 'x_169' | 'long';
      theme: 'velvet' | 'champagne' | 'obsidian';
      nickname: string;
    }) => {
      if (!report) return Promise.resolve('');
      return generateFactor23ViralPoster({ report, ...params });
    },
    [report]
  );

  const buildChallengeUrl = useCallback(
    (nickname: string) => {
      if (!report) return '';
      return buildP2PChallengeUrl(encodeFactor23P2PToken(report, nickname));
    },
    [report]
  );

  const handleCopy = async () => {
    if (!report) return;
    const top6 = report.topFactors
      .slice(0, 6)
      .map((f) => `${f.code}·${f.name}：${f.score}分`)
      .join(' | ');
    const txt = [
      `【麋鹿测评 · A–W 23 维性偏好数据化分析（${report.totalCount}题）】`,
      report.headline,
      `Top 6 高分因子：${top6}`,
      report.overview,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  if (stage === 'intro') {
    const draftCount = draft ? Object.keys(draft.answers).length : 0;
    const draftTotal = draft?.mode === 'quick23' ? 23 : 69;

    return (
      <main className="mx-auto max-w-4xl px-4 py-9 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={onBackToHub}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#C4A6B1] transition hover:text-[#FDF6F8]"
        >
          <ArrowLeft size={15} weight="bold" />
          <span>返回首页</span>
        </button>

        <div className="velvet-card rounded-3xl p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E56389]/40 bg-[#D4456E]/20 px-3.5 py-1 text-xs font-semibold text-[#F7C5D3]">
            <StarFour size={14} weight="fill" />
            <span>原版 23 因子复刻 · A–W 星芒雷达图</span>
          </span>

          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
            A–W 23 维性偏好测试
            <span className="text-[#E56389]">（69 题经典完整版）</span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            完整还原全网经典的 23 项性心理因子矩阵（A 扮演 → W 恋物），精确 69 题交叉评估（每因子 3 题，0–25 分制），生成标志性的 23 轴星芒大雷达图、最高因子自动高亮与完整 A–W 因子得分总表。
          </p>

          {/* Preview of all 23 A-W tags */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {FACTOR_LIST.map((f) => (
              <span
                key={f.code}
                className="rounded-lg border border-[#F5D6DF]/12 bg-white/[0.03] px-2.5 py-1 text-[11px] text-[#D8BFC7]"
              >
                <span className="mr-1 font-semibold text-[#E56389]">{f.code}</span>
                {f.name}
              </span>
            ))}
          </div>

          {/* Mode Selection */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMode('full69')}
              className={`rounded-2xl border p-4 text-left transition ${
                mode === 'full69'
                  ? 'border-[#E56389] bg-[#D4456E]/18 shadow-[0_0_24px_rgba(212,69,110,0.2)]'
                  : 'border-[#F5D6DF]/12 bg-white/[0.03] hover:border-[#D4456E]/45'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#FDF6F8]">69 题经典完整版</span>
                <span className="rounded-full bg-[#D4456E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {isFullUnlocked ? '23 因子 × 3 题' : 'Pro / ¥9.9'}
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#C4A6B1]">
                约 6–8 分钟 · 精度最高，原汁原味 69 题星芒雷达
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('quick23')}
              className={`rounded-2xl border p-4 text-left transition ${
                mode === 'quick23'
                  ? 'border-[#E56389] bg-[#D4456E]/18 shadow-[0_0_24px_rgba(212,69,110,0.2)]'
                  : 'border-[#F5D6DF]/12 bg-white/[0.03] hover:border-[#D4456E]/45'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#FDF6F8]">23 题极速体验版</span>
                <span className="rounded-full border border-[#F5D6DF]/20 bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-[#F5D6DF]">
                  免费体验
                </span>
              </div>
              <p className="mt-1.5 text-xs text-[#C4A6B1]">
                约 2 分钟 · 快速生成全部 A–W 23 维雷达与得分表
              </p>
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleStartFresh(mode)}
              className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:flex-none"
            >
              <span>
                {mode === 'full69'
                  ? isFullUnlocked
                    ? '开始 69 题完整版测试'
                    : '解锁并开始 69 题完整版'
                  : '免费开始 23 题极速版测试'}
              </span>
              <ArrowRight size={17} weight="bold" />
            </button>

            {draft && draftCount > 0 && (
              <button
                type="button"
                onClick={handleResumeDraft}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E56389]/50 bg-[#D4456E]/15 px-5 py-3 text-sm font-medium text-[#F7CFD9]"
              >
                <Play size={14} weight="fill" />
                <span className="tabular-nums">
                  继续上次 ({draftCount}/{draftTotal})
                </span>
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  if (stage === 'quiz') {
    const val = answers[currentQ.id];
    const meta = FACTOR_LIST.find((f) => f.code === currentQ.code)!;

    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-5 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5D6DF]/16 bg-white/[0.04] px-3 py-1 text-xs text-[#D6B8C2] hover:text-white"
            >
              <ArrowLeft size={13} weight="bold" />
              <span>暂存返回</span>
            </button>
            <span className="rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
              因子 {meta.code} · {meta.name}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="tabular-nums font-semibold text-[#FDF6F8]">
              {answeredCount}/{total} ({progressPct}%)
            </span>
            <button
              type="button"
              onClick={() => setShowCard(true)}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-[#FDF6F8]"
            >
              <GridFour size={14} weight="bold" className="text-[#E56389]" />
              <span>答题卡</span>
            </button>
          </div>
        </div>

        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9B224A] via-[#D4456E] to-[#F289A7] shadow-[0_0_16px_rgba(229,99,137,0.6)] transition-all duration-300"
            style={{ width: `${Math.max(progressPct, 3)}%` }}
          />
        </div>

        <div className="velvet-card overflow-hidden rounded-3xl">
          <div className="p-6 sm:p-9">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentQ.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -16 }}
                transition={{ duration: 0.2 }}
              >
                <span className="tabular-nums text-xs font-medium tracking-[0.18em] text-[#B89BA5]">
                  FACTOR {meta.code} · QUESTION {String(currentIdx + 1).padStart(2, '0')} / {total}
                </span>

                <h2 className="font-editorial mt-4 text-xl font-medium leading-relaxed text-[#FDF6F8] sm:text-2xl">
                  {currentQ.text}
                </h2>

                <div className="mt-7 space-y-2.5">
                  {LIKERT_OPTIONS.map((opt) => {
                    const selected = val === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleChoose(opt.value)}
                        className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition active:scale-[0.99] sm:px-5 sm:py-4 ${
                          selected
                            ? 'border-[#E56389] bg-gradient-to-r from-[#D4456E]/35 via-[#9B224A]/35 to-[#6E1836]/30 text-white shadow-[0_8px_24px_rgba(212,69,110,0.28)]'
                            : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#EAD6DC] hover:border-[#D4456E]/50 hover:bg-[#D4456E]/10'
                        }`}
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`tabular-nums flex h-7 w-7 items-center justify-center rounded-lg text-xs font-semibold ${
                              selected
                                ? 'bg-[#D4456E] text-white'
                                : 'border border-[#F5D6DF]/16 bg-white/[0.05] text-[#C4A6B1]'
                            }`}
                          >
                            {opt.value}
                          </span>
                          <span className="text-sm font-medium sm:text-base">{opt.label}</span>
                        </div>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            selected
                              ? 'border-[#F5D6DF] bg-[#E56389] text-white'
                              : 'border-[#F5D6DF]/25'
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 bg-black/20 px-6 py-4 sm:px-9">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-4 py-2 text-sm text-[#FDF6F8] disabled:opacity-35"
            >
              <ArrowLeft size={15} weight="bold" />
              <span>上一题</span>
            </button>

            <label className="order-3 flex w-full cursor-pointer items-center justify-center gap-2 border-t border-[#F5D6DF]/10 pt-3 text-xs text-[#C4A6B1] sm:order-none sm:w-auto sm:border-none sm:pt-0">
              <input
                type="checkbox"
                checked={autoAdvance}
                onChange={(e) => setAutoAdvance(e.target.checked)}
                className="h-4 w-4 accent-[#D4456E]"
              />
              <span>选择后自动下一题</span>
            </label>

            {allAnswered || currentIdx === total - 1 ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white"
              >
                <span>{allAnswered ? '生成 23 维星芒报告' : '定位未答题'}</span>
                <ArrowRight size={15} weight="bold" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(total - 1, i + 1))}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.05] px-4 py-2 text-sm text-[#FDF6F8]"
              >
                <span>下一题</span>
                <ArrowRight size={15} weight="bold" />
              </button>
            )}
          </div>
        </div>

        {/* Bottom-sheet / Modal Question Card */}
        <AnimatePresence>
          {showCard && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4"
              onClick={() => setShowCard(false)}
            >
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label="23维测试答题卡"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 24 }}
                onClick={(e) => e.stopPropagation()}
                className="velvet-card safe-pb max-h-[82dvh] w-full max-w-lg overflow-hidden rounded-t-3xl sm:rounded-3xl"
              >
                <div className="flex items-center justify-between border-b border-[#F5D6DF]/10 px-6 py-4">
                  <div>
                    <h3 className="text-base font-semibold text-[#FDF6F8]">全部题目答题卡</h3>
                    <p className="tabular-nums text-xs text-[#BDA0AA]">
                      已答 {answeredCount} / {total} 题
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCard(false)}
                    className="rounded-lg p-1.5 text-[#C4A6B1] hover:bg-white/10"
                  >
                    <X size={18} weight="bold" />
                  </button>
                </div>
                <div className="grid max-h-[54dvh] grid-cols-7 gap-2 overflow-y-auto p-5 sm:grid-cols-8">
                  {questions.map((q, idx) => {
                    const done = answers[q.id] !== undefined;
                    const cur = idx === currentIdx;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => {
                          setCurrentIdx(idx);
                          setShowCard(false);
                        }}
                        className={`tabular-nums flex h-9 items-center justify-center rounded-lg text-xs font-semibold ${
                          cur
                            ? 'bg-[#D4456E] text-white ring-2 ring-[#F5D6DF]/70'
                            : done
                              ? 'border border-[#D4456E]/40 bg-[#D4456E]/20 text-[#F7C5D3]'
                              : 'border border-[#F5D6DF]/12 bg-white/[0.03] text-[#9E828C]'
                        }`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    );
  }

  if (!report) return null;

  const activeFactor =
    report.factors.find((f) => f.code === selectedCode) ?? report.topFactors[0];
  const tableRows = sortByScore ? report.topFactors : report.factors;

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-32 sm:px-6 sm:py-12 md:pb-24">
        {/* Top Data Analysis Banner + 23-Axis Starburst Radar */}
        <section className="velvet-card relative overflow-hidden rounded-3xl p-5 sm:p-8">
          <div className="flex flex-col items-center text-center">
            <span className="rounded-full bg-gradient-to-r from-[#D4456E] to-[#9B224A] px-6 py-1.5 text-xs font-semibold tracking-widest text-white shadow-[0_6px_22px_rgba(212,69,110,0.42)]">
              数据化分析 · A–W 23 维星芒雷达
            </span>
            <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-3xl">
              {report.headline}
            </h1>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[#D6BDC5] sm:text-sm">
              {report.overview}
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* 23-Axis Radar Chart */}
            <div className="lg:col-span-7">
              <Radar23Chart
                factors={report.factors}
                maxScore={report.maxScore}
                activeCode={activeFactor.code}
                onSelectFactor={(code) => setSelectedCode(code)}
              />
              <p className="text-center text-[11px] text-[#9E828C]">
                金色高亮为你的峰值因子 · 点击雷达图任意因子查看专属解读
              </p>
            </div>

            {/* Selected Factor Detail + Top 3 Peak Cards + Share Actions */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              {/* Interactive Active Factor Card */}
              <div className="rounded-2xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#3A1224] via-[#1E0E17] to-[#140A10] p-5">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#FDE6C4] px-2.5 py-0.5 text-xs font-bold text-[#1B110C]">
                    因子 {activeFactor.code} · {activeFactor.name}
                  </span>
                  <span className="tabular-nums text-2xl font-bold text-[#FDF6F8]">
                    {activeFactor.score}
                    <span className="ml-0.5 text-xs font-normal text-[#BDA0AA]">/25</span>
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] tracking-wider text-[#F289A7]">
                  {activeFactor.english.toUpperCase()} · {activeFactor.category} · 强度{activeFactor.level}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[#E6CED6] sm:text-sm">
                  {activeFactor.highNote}
                </p>
              </div>

              {/* Top 3 Summary Pills */}
              <div className="grid grid-cols-3 gap-2">
                {report.topFactors.slice(0, 3).map((tf, i) => (
                  <button
                    key={tf.code}
                    type="button"
                    onClick={() => setSelectedCode(tf.code)}
                    className={`rounded-xl border p-3 text-left transition ${
                      activeFactor.code === tf.code
                        ? 'border-[#E56389] bg-[#D4456E]/22'
                        : 'border-[#F5D6DF]/12 bg-white/[0.03] hover:border-[#D4456E]/45'
                    }`}
                  >
                    <span className="text-[10px] font-semibold text-[#F289A7]">
                      TOP {i + 1} · {tf.code}
                    </span>
                    <div className="mt-1 text-sm font-semibold text-[#FDF6F8]">{tf.name}</div>
                    <div className="tabular-nums mt-0.5 text-xs font-bold text-[#FDE6C4]">
                      {tf.score} 分
                    </div>
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setPosterOpen(true)}
                  className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 py-3 text-xs font-semibold text-white sm:text-sm"
                >
                  <ImageSquare size={17} weight="bold" />
                  <span>小红书 / 抖音 / X 海报 &amp; 挑战</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/22 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-white sm:text-sm"
                >
                  {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                  <span>{copied ? '已复制' : '复制'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* P2P Dual-Overlay 23-Factor Comparison */}
        <DualRadar23Card
          myReport={report}
          incomingPartner={activePartner}
          isUnlocked={isCoupleUnlocked}
          onRequestUnlock={() =>
            onRequestUnlock(
              'couple',
              'P2P 双人 23 维叠加星芒雷达对比属于 Pro / 双人模块权益，解锁后立即查看契合度与互补火花。'
            )
          }
          onSetPartner={handleSetPartner}
        />

        {/* Full A-W 23-Factor Score Table (Matching the iconic striped table layout in Midnight Velvet) */}
        <section className="velvet-card mt-7 overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F5D6DF]/12 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-2">
              <Sparkle size={18} weight="duotone" className="text-[#E56389]" />
              <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
                A–W 完整 23 维因子得分总表
              </h2>
            </div>

            <div className="flex rounded-full border border-[#F5D6DF]/14 bg-white/[0.03] p-1 text-xs">
              <button
                type="button"
                onClick={() => setSortByScore(false)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  !sortByScore ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                }`}
              >
                A–W 经典序
              </button>
              <button
                type="button"
                onClick={() => setSortByScore(true)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  sortByScore ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                }`}
              >
                得分由高到低
              </button>
            </div>
          </div>

          {/* Table Header */}
          <div className="grid grid-cols-12 bg-gradient-to-r from-[#8F2246] via-[#B8325E] to-[#8F2246] px-4 py-3 text-xs font-semibold text-white sm:px-7 sm:text-sm">
            <div className="col-span-2 text-center">维度</div>
            <div className="col-span-4 text-center sm:col-span-3">因子</div>
            <div className="col-span-4 hidden sm:block sm:col-span-5">强度分布</div>
            <div className="col-span-6 text-center sm:col-span-2">得分</div>
          </div>

          {/* 23 Factor Rows */}
          <div className="divide-y divide-[#F5D6DF]/8">
            {tableRows.map((item, idx) => {
              const isPeak = report.maxScore > 0 && item.score === report.maxScore;
              const isSelected = activeFactor.code === item.code;
              const pct = Math.round((item.score / 25) * 100);
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setSelectedCode(item.code)}
                  className={`grid w-full grid-cols-12 items-center px-4 py-3.5 text-left transition sm:px-7 ${
                    isSelected
                      ? 'bg-[#D4456E]/20'
                      : idx % 2 === 1
                        ? 'bg-white/[0.03] hover:bg-white/[0.06]'
                        : 'bg-transparent hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="col-span-2 text-center text-sm font-bold text-[#F289A7]">
                    {item.code}
                  </div>
                  <div className="col-span-4 flex items-center justify-center sm:col-span-3">
                    <span
                      className={
                        isPeak
                          ? 'rounded-md bg-[#FDE6C4] px-2.5 py-0.5 text-sm font-bold text-[#1B110C] shadow-[0_0_14px_rgba(253,230,196,0.45)]'
                          : 'text-sm font-medium text-[#FDF6F8]'
                      }
                    >
                      {item.name}
                    </span>
                  </div>
                  <div className="col-span-4 hidden items-center gap-3 pr-4 sm:col-span-5 sm:flex">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#F59BB4]"
                        style={{ width: `${Math.max(pct, 4)}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-xs text-[#BDA0AA]">
                      {item.level}
                    </span>
                  </div>
                  <div className="tabular-nums col-span-6 flex items-center justify-center gap-2 sm:col-span-2">
                    <span
                      className={`text-sm font-bold ${
                        isPeak ? 'text-[#FDE6C4]' : 'text-[#FDF6F8]'
                      }`}
                    >
                      {item.score}
                    </span>
                    <span className="text-[11px] text-[#9E828C] sm:hidden">
                      ({item.level})
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8] sm:text-sm"
          >
            返回首页
          </button>
          <button
            type="button"
            onClick={() => handleStartFresh(mode)}
            className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
          >
            <ArrowClockwise size={15} weight="bold" />
            <span>重新测评</span>
          </button>
        </div>
      </main>

      {/* Mobile Sticky Bottom Share Dock */}
      <div className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-[#F5D6DF]/14 bg-[#0D090C]/90 px-4 pt-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPosterOpen(true)}
            className="velvet-glow-btn flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
          >
            <ImageSquare size={18} weight="bold" />
            <span>小红书 / 抖音 / X 分享海报</span>
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-[#FDF6F8]"
          >
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>

      <ViralShareModal
        open={posterOpen}
        moduleTitle="A–W 23 维性偏好测试"
        headline={report.headline}
        highlights={summarizeTopFactors(report.topFactors)}
        filenamePrefix={`23维星芒-${report.topFactors[0]?.name ?? '结果'}`}
        canExportHd={isFullUnlocked}
        onRequestUnlock={() =>
          onRequestUnlock(
            'factor23',
            '导出小红书 / 抖音 / X 高清无水印海报需解锁单项（¥9.9）或全站 Pro（¥19.9）。'
          )
        }
        buildChallengeUrl={buildChallengeUrl}
        renderPoster={renderViralPoster}
        onClose={() => setPosterOpen(false)}
      />
    </>
  );
}
