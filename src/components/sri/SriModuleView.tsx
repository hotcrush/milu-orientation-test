import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Compass,
  Copy,
  ImageSquare,
  Keyhole,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { LIKERT_OPTIONS } from '../../data/questions';
import { calculateSriReport, SRI_QUESTIONS, type SriReport } from '../../data/sriModule';
import type { LikertValue } from '../../types/assessment';
import { generateSriPosterDataUrl } from '../../utils/suitePoster';
import { SuitePosterModal } from '../SuitePosterModal';

interface SriModuleViewProps {
  initialReport?: SriReport | null;
  onCompleteReport: (report: SriReport) => void;
  onBackToHub: () => void;
}

export function SriModuleView({
  initialReport,
  onCompleteReport,
  onBackToHub,
}: SriModuleViewProps) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'report'>(
    initialReport ? 'report' : 'intro'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LikertValue>>({});
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [report, setReport] = useState<SriReport | null>(initialReport ?? null);
  const [copied, setCopied] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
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

  const total = SRI_QUESTIONS.length;
  const currentQ = SRI_QUESTIONS[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === total;
  const progressPct = Math.round((answeredCount / total) * 100);

  const handleChoose = (val: LikertValue) => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setAnswers((prev) => ({ ...prev, [currentQ.id]: val }));
    if (autoAdvance && currentIdx < total - 1) {
      timerRef.current = window.setTimeout(() => {
        setCurrentIdx((i) => Math.min(total - 1, i + 1));
      }, 200);
    }
  };

  const handleSubmit = () => {
    if (!allAnswered) {
      const missing = SRI_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
      if (missing !== -1) setCurrentIdx(missing);
      return;
    }
    const nextReport = calculateSriReport(answers);
    setReport(nextReport);
    onCompleteReport(nextReport);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPoster = useCallback(
    (theme: 'velvet' | 'champagne' | 'obsidian', nickname: string) => {
      if (!report) return Promise.resolve('');
      return generateSriPosterDataUrl(report, theme, nickname);
    },
    [report]
  );

  const handleCopy = async () => {
    if (!report) return;
    const dims = report.dimensions
      .map((d) => `· ${d.label}：${d.score}分（${d.level}）`)
      .join('\n');
    const txt = [
      '【暗夜麋鹿 · 性压抑指数测评 (SRI)】',
      `综合指数：${report.totalIndex} / 100（${report.tierTitle}）`,
      report.summary,
      '',
      dims,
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
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={onBackToHub}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#C4A6B1] transition hover:text-[#FDF6F8]"
        >
          <ArrowLeft size={15} weight="bold" />
          <span>返回暗夜私密测评馆</span>
        </button>

        <div className="velvet-card rounded-3xl p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
            <Keyhole size={14} weight="duotone" />
            <span>性压抑指数测评 (SRI) · 24 题深度量表</span>
          </span>

          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
            你的克制，是真正的清冷，
            <span className="text-[#E56389]">还是尚未松绑的隐性压抑？</span>
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            从“观念束缚与羞耻内耗”、“欲望表达顾虑”、“亲密紧绷与理智刹车”、“自我愉悦许可门槛”四个心理学维度，温柔量化你的 0–100 性压抑指数，并生成专属松绑指南。
          </p>

          <div className="mt-8">
            <button
              type="button"
              onClick={() => setStage('quiz')}
              className="velvet-glow-btn inline-flex w-full items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:w-auto"
            >
              <span>开始 24 题 SRI 测评</span>
              <ArrowRight size={17} weight="bold" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (stage === 'quiz') {
    const val = answers[currentQ.id];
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
              <span>测评馆</span>
            </button>
            <span className="rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
              {currentQ.tag}
            </span>
          </div>
          <span className="tabular-nums font-semibold text-[#FDF6F8]">
            {answeredCount}/{total} ({progressPct}%)
          </span>
        </div>

        <div className="mb-6 h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#9B224A] via-[#D4456E] to-[#F289A7] transition-all duration-300"
            style={{ width: `${Math.max(progressPct, 4)}%` }}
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
                  SRI INDEX {String(currentIdx + 1).padStart(2, '0')} / {total}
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
                <span>{allAnswered ? '生成 SRI 压抑报告' : '定位未答题'}</span>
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
      </main>
    );
  }

  if (!report) return null;

  // Semicircular SVG Gauge math (r = 92, half-circumference = PI * 92 ≈ 289.03)
  const r = 92;
  const arcLen = Math.PI * r;
  const dashOffset = arcLen * (1 - report.totalIndex / 100);

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-32 sm:px-6 sm:py-12 md:pb-24">
        <section className="relative overflow-hidden rounded-3xl border border-[#E56389]/30 bg-gradient-to-br from-[#3A1023] via-[#1C0C15] to-[#11090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.3)] sm:p-10">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
            {/* Semicircular Gauge */}
            <div className="flex flex-col items-center lg:col-span-5">
              <svg viewBox="0 0 240 142" className="w-full max-w-[260px]" role="img" aria-label="SRI性压抑指数仪表盘">
                <defs>
                  <linearGradient id="sriGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#8F2246" />
                    <stop offset="100%" stopColor="#F289A7" />
                  </linearGradient>
                </defs>
                <path
                  d="M 28 118 A 92 92 0 0 1 212 118"
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="16"
                  strokeLinecap="round"
                />
                <motion.path
                  d="M 28 118 A 92 92 0 0 1 212 118"
                  fill="none"
                  stroke="url(#sriGaugeGrad)"
                  strokeWidth="16"
                  strokeLinecap="round"
                  strokeDasharray={arcLen}
                  initial={{ strokeDashoffset: arcLen }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                />
                <text
                  x="120"
                  y="98"
                  textAnchor="middle"
                  fill="#FDF6F8"
                  fontSize="42"
                  fontWeight="700"
                  className="tabular-nums"
                >
                  {report.totalIndex}
                </text>
                <text x="120" y="122" textAnchor="middle" fill="#D6A6B6" fontSize="11">
                  SRI 综合压抑指数 / 100
                </text>
              </svg>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-[0.18em] text-[#F289A7]">
                {report.tierEnglish.toUpperCase()}
              </p>
              <h1 className="font-editorial mt-2 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
                {report.tierTitle}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9] sm:text-base">
                {report.summary}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#C9AEB8] sm:text-sm">
                {report.deepNote}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setPosterOpen(true)}
                  className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:flex-none sm:text-sm"
                >
                  <ImageSquare size={17} weight="bold" />
                  <span>一键生成 SRI 海报</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                >
                  {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                  <span>{copied ? '已复制' : '复制摘要'}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Dimensions Breakdown */}
        <section className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          {report.dimensions.map((dim) => (
            <div key={dim.id} className="velvet-card rounded-2xl p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#FDF6F8] sm:text-base">
                  {dim.label}
                </h2>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#D4456E]/22 px-2.5 py-0.5 text-xs font-semibold text-[#F7C5D3]">
                    {dim.level}
                  </span>
                  <span className="tabular-nums text-sm font-bold text-[#FDF6F8]">
                    {dim.score}/100
                  </span>
                </div>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${dim.score}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#F289A7]"
                />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#C4A6B1] sm:text-sm">
                {dim.description}
              </p>
            </div>
          ))}
        </section>

        {/* Unwinding Tips */}
        <section className="velvet-card mt-7 rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-2">
            <Compass size={20} weight="duotone" className="text-[#E56389]" />
            <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
              温和自我松绑建议
            </h2>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {report.tips.map((tip, i) => (
              <div
                key={i}
                className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4"
              >
                <span className="tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#D4456E]/22 text-xs font-bold text-[#F7C5D3]">
                  0{i + 1}
                </span>
                <p className="mt-3 text-xs leading-relaxed text-[#D8BFC7] sm:text-sm">{tip}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onBackToHub}
            className="rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8] sm:text-sm"
          >
            返回测评馆
          </button>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setCurrentIdx(0);
              setReport(null);
              setStage('quiz');
            }}
            className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
          >
            <ArrowClockwise size={15} weight="bold" />
            <span>重新测试</span>
          </button>
        </div>
      </main>

      <div className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-[#F5D6DF]/14 bg-[#0D090C]/90 px-4 pt-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPosterOpen(true)}
            className="velvet-glow-btn flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
          >
            <ImageSquare size={18} weight="bold" />
            <span>一键生成 SRI 海报</span>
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

      <SuitePosterModal
        open={posterOpen}
        title="SRI 性压抑指数测评海报"
        filenamePrefix={`性压抑指数报告-${report.totalIndex}分`}
        renderPoster={renderPoster}
        onClose={() => setPosterOpen(false)}
      />
    </>
  );
}
