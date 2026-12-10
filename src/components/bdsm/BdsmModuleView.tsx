import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Crown,
  ImageSquare,
  Sparkle,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BDSM_QUESTIONS,
  calculateBdsmReport,
  type BdsmReport,
} from '../../data/bdsmModule';
import { LIKERT_OPTIONS } from '../../data/questions';
import type { LikertValue } from '../../types/assessment';
import { generateBdsmPosterDataUrl } from '../../utils/suitePoster';
import { SuitePosterModal } from '../SuitePosterModal';

interface BdsmModuleViewProps {
  initialReport?: BdsmReport | null;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
  onCompleteReport: (report: BdsmReport) => void;
  onBackToHub: () => void;
}

export function BdsmModuleView({
  initialReport,
  isUnlocked,
  onRequestUnlock,
  onCompleteReport,
  onBackToHub,
}: BdsmModuleViewProps) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'report'>(
    initialReport ? 'report' : 'intro'
  );
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LikertValue>>({});
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [report, setReport] = useState<BdsmReport | null>(initialReport ?? null);
  const [onlyHigh, setOnlyHigh] = useState(false);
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

  const total = BDSM_QUESTIONS.length;
  const currentQ = BDSM_QUESTIONS[currentIdx];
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
      const missing = BDSM_QUESTIONS.findIndex((q) => answers[q.id] === undefined);
      if (missing !== -1) setCurrentIdx(missing);
      return;
    }
    const nextReport = calculateBdsmReport(answers);
    setReport(nextReport);
    onCompleteReport(nextReport);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIdx(0);
    setReport(null);
    setStage('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPoster = useCallback(
    (theme: 'velvet' | 'champagne' | 'obsidian', nickname: string) => {
      if (!report) return Promise.resolve('');
      return generateBdsmPosterDataUrl(report, theme, nickname);
    },
    [report]
  );

  const handleCopySummary = async () => {
    if (!report) return;
    const top5 = report.roles
      .slice(0, 5)
      .map((r, i) => `${i + 1}. ${r.name}（${r.english}）：${r.score}%`)
      .join('\n');
    const txt = [
      '【麋鹿测评 · BDSM 16 维亲密角色谱】',
      `NO.1 主角色：${report.topRole.name} (${report.topRole.score}%)`,
      report.summary,
      '',
      'Top 5 反差角色匹配度：',
      top5,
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
          <span>返回首页</span>
        </button>

        <div className="velvet-card rounded-3xl p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
            <Crown size={14} weight="duotone" />
            <span>BDSM 16 维亲密角色谱 · 36 题完整版</span>
          </span>

          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
            BDSM 16 维亲密角色谱
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            参考经典多维亲密角色模型，通过 36 道沉浸情境题，同时量化你在主导掌控、柔情臣服、傲娇挑衅（Brat）、傲娇驯服、野性猎手/猎物、丝带束缚、言语挑逗、视觉沉迷与纯爱温和等 16 种角色上的真实百分比排行。
          </p>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {['16 种角色百分比', '约 4 分钟完成', '高清排行长图', '纯本地私密'].map((tag) => (
              <div
                key={tag}
                className="rounded-xl border border-[#F5D6DF]/12 bg-white/[0.03] px-3 py-2.5 text-center text-xs font-medium text-[#E4CBD3]"
              >
                {tag}
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (!isUnlocked) {
                  onRequestUnlock();
                  return;
                }
                setStage('quiz');
              }}
              className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:flex-none"
            >
              <span>{isUnlocked ? '开始 36 题角色测评' : '解锁并开始 36 题测评（¥9.9 / Pro）'}</span>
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
              <span>首页</span>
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
                  ROLE CHECK {String(currentIdx + 1).padStart(2, '0')} / {total}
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
                <span>{allAnswered ? '揭晓 16 维角色榜' : '定位未答题'}</span>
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

  const displayedRoles = onlyHigh
    ? report.roles.filter((r) => r.score >= 60)
    : report.roles;

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-32 sm:px-6 sm:py-12 md:pb-24">
        {/* Top Hero */}
        <section className="relative overflow-hidden rounded-3xl border border-[#E56389]/30 bg-gradient-to-br from-[#3A1023] via-[#1C0C15] to-[#11090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.32)] sm:p-10">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#D4456E] px-3.5 py-1 text-xs font-semibold text-white">
              NO.1 核心主角色 · {report.topRole.score}%
            </span>
            <span className="text-xs text-[#BD9DA8]">BDSM 16 维角色完整榜</span>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-xs font-medium tracking-[0.18em] text-[#F289A7]">
                {report.topRole.english.toUpperCase()} · {report.topRole.tagline}
              </p>
              <h1 className="font-editorial mt-2 text-3xl font-semibold text-[#FDF6F8] sm:text-4xl">
                {report.topRole.name}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9] sm:text-base">
                {report.summary}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => setPosterOpen(true)}
                className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 py-3 text-xs font-semibold text-white sm:flex-none sm:py-2.5 sm:text-sm"
              >
                <ImageSquare size={17} weight="bold" />
                <span>一键生成排行海报</span>
              </button>
              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-3 text-xs font-semibold text-white sm:py-2.5 sm:text-sm"
              >
                {copied ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                <span>{copied ? '已复制' : '复制摘要'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Top 3 Contrast Roles */}
        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {report.roles.slice(0, 3).map((role, idx) => (
            <div
              key={role.id}
              className={`velvet-card rounded-2xl p-5 ${
                idx === 0 ? 'border-[#E56389]/50' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#D4456E]/22 px-2.5 py-0.5 text-xs font-semibold text-[#F7C5D3]">
                  TOP 0{idx + 1}
                </span>
                <span className="tabular-nums text-2xl font-bold text-[#FDF6F8]">
                  {role.score}%
                </span>
              </div>
              <h2 className="font-editorial mt-3 text-lg font-semibold text-[#FDF6F8]">
                {role.name}
              </h2>
              <p className="text-[11px] tracking-wide text-[#9E828C]">{role.english}</p>
              <p className="mt-2 text-xs leading-relaxed text-[#C9AEB8]">
                {role.description}
              </p>
            </div>
          ))}
        </section>

        {/* All 16 Roles Ranking */}
        <section className="velvet-card mt-7 rounded-2xl p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkle size={18} weight="duotone" className="text-[#E56389]" />
              <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8] sm:text-xl">
                16 维亲密角色匹配度全榜
              </h2>
            </div>

            <div className="flex rounded-full border border-[#F5D6DF]/14 bg-white/[0.03] p-1 text-xs">
              <button
                type="button"
                onClick={() => setOnlyHigh(false)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  !onlyHigh ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                }`}
              >
                全部 16 项
              </button>
              <button
                type="button"
                onClick={() => setOnlyHigh(true)}
                className={`rounded-full px-3 py-1 font-medium transition ${
                  onlyHigh ? 'bg-[#D4456E] text-white' : 'text-[#C4A6B1]'
                }`}
              >
                高契合 60%+
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {displayedRoles.map((role, idx) => (
              <div
                key={role.id}
                className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.025] p-4"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="tabular-nums text-xs font-semibold text-[#E56389]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h3 className="text-sm font-semibold text-[#FDF6F8]">{role.name}</h3>
                    <span className="text-[11px] text-[#9A7D88]">{role.english}</span>
                  </div>
                  <span className="tabular-nums text-sm font-bold text-[#F289A7]">
                    {role.score}%
                  </span>
                </div>

                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${role.score}%` }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#F59BB4]"
                  />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#BCA0AA]">{role.tagline}</p>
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
            返回首页
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
          >
            <ArrowClockwise size={15} weight="bold" />
            <span>重新测一次</span>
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
            <span>一键生成 16 维排行海报</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-[#FDF6F8]"
          >
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>

      <SuitePosterModal
        open={posterOpen}
        title="BDSM 16 维亲密角色排行海报"
        filenamePrefix={`角色榜-${report.topRole.name}`}
        renderPoster={renderPoster}
        onClose={() => setPosterOpen(false)}
      />
    </>
  );
}
