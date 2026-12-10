import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  LockSimple,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import type { LikertValue } from '../../types/assessment';
import type { DualControlReport, KinkReport } from '../../data/proPlusExtraModules';

export interface SimpleQuizQuestion {
  id: string;
  order: number;
  text: string;
  tag: string;
}

const SCALE_OPTIONS: { value: LikertValue; label: string; short: string }[] = [
  { value: 1, label: '非常不符合', short: '1' },
  { value: 2, label: '不太符合', short: '2' },
  { value: 3, label: '一般 / 看情况', short: '3' },
  { value: 4, label: '比较符合', short: '4' },
  { value: 5, label: '非常符合', short: '5' },
];

interface ProPlusQuizPanelProps {
  title: string;
  subtitle: string;
  questions: SimpleQuizQuestion[];
  answers: Record<string, LikertValue>;
  isProPlus: boolean;
  onAnswer: (id: string, value: LikertValue) => void;
  onSubmit: () => void;
  submitLabel: string;
  lockedSubmitLabel: string;
}

export function ProPlusQuizPanel({
  title,
  subtitle,
  questions,
  answers,
  isProPlus,
  onAnswer,
  onSubmit,
  submitLabel,
  lockedSubmitLabel,
}: ProPlusQuizPanelProps) {
  const [index, setIndex] = useState(0);
  const [autoAdvance, setAutoAdvance] = useState(true);

  const safeIndex = Math.min(index, questions.length - 1);
  const current = questions[safeIndex];
  const answeredCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const allAnswered = answeredCount === questions.length;
  const progress = Math.round((answeredCount / questions.length) * 100);

  const handleSelect = (val: LikertValue) => {
    onAnswer(current.id, val);
    if (autoAdvance && safeIndex < questions.length - 1) {
      window.setTimeout(() => {
        setIndex((prev) => Math.min(questions.length - 1, prev + 1));
      }, 170);
    }
  };

  const jumpToFirstUnanswered = () => {
    const idx = questions.findIndex((q) => answers[q.id] === undefined);
    if (idx !== -1) setIndex(idx);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="velvet-card rounded-3xl p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="font-editorial text-xl font-semibold text-[#FDF6F8] sm:text-2xl">
              {title}
            </h1>
            <p className="mt-1 text-xs text-[#BDA0AA] sm:text-sm">{subtitle}</p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-3 py-1.5 text-[11px] text-[#DFC6CE]">
            <input
              type="checkbox"
              checked={autoAdvance}
              onChange={(e) => setAutoAdvance(e.target.checked)}
              className="accent-[#D4456E]"
            />
            <span>选择后自动下一题</span>
          </label>
        </div>

        {/* Progress */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-[#C9AEB8]">
            <span className="tabular-nums font-medium">
              第 {safeIndex + 1} / {questions.length} 题
            </span>
            <span className="tabular-nums text-[#FDE6C4]">
              已完成 {answeredCount}/{questions.length} ({progress}%)
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#FDE6C4] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Active Question */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.18 }}
            className="mt-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4456E]/35 bg-[#D4456E]/14 px-3 py-1 text-[11px] font-medium text-[#F7C5D3]">
              <span className="tabular-nums font-semibold">
                Q{String(current.order).padStart(2, '0')}
              </span>
              <span>·</span>
              <span>{current.tag}</span>
            </div>

            <h2 className="font-editorial mt-4 min-h-[4.25rem] text-lg font-medium leading-relaxed text-[#FDF6F8] sm:text-xl sm:leading-relaxed">
              {current.text}
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-2.5">
              {SCALE_OPTIONS.map((opt) => {
                const selected = answers[current.id] === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm transition active:scale-[0.99] ${
                      selected
                        ? 'border-[#E56389] bg-[#D4456E]/24 text-[#FDF6F8] shadow-[0_0_24px_rgba(212,69,110,0.22)]'
                        : 'border-[#F5D6DF]/12 bg-white/[0.025] text-[#DFC6CE] hover:border-[#D4456E]/45 hover:bg-white/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className={`tabular-nums flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          selected
                            ? 'bg-[#E56389] text-white'
                            : 'bg-white/10 text-[#C9AEB8]'
                        }`}
                      >
                        {opt.short}
                      </span>
                      <span className="font-medium">{opt.label}</span>
                    </span>
                    {selected && <Check size={16} weight="bold" className="text-[#FDE6C4]" />}
                  </button>
                );
              })}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 pt-5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5D6DF]/18 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#FDF6F8] disabled:opacity-40"
            >
              <ArrowLeft size={14} weight="bold" />
              <span>上一题</span>
            </button>
            <button
              type="button"
              disabled={safeIndex === questions.length - 1}
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5D6DF]/18 bg-white/[0.05] px-4 py-2 text-xs font-semibold text-[#FDF6F8] disabled:opacity-40"
            >
              <span>下一题</span>
              <ArrowRight size={14} weight="bold" />
            </button>
          </div>

          {allAnswered ? (
            <button
              type="button"
              onClick={onSubmit}
              className="velvet-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white"
            >
              {!isProPlus && <LockSimple size={15} weight="bold" />}
              <span>{isProPlus ? submitLabel : lockedSubmitLabel}</span>
              <ArrowRight size={15} weight="bold" />
            </button>
          ) : (
            <button
              type="button"
              onClick={jumpToFirstUnanswered}
              className="text-xs font-medium text-[#F289A7] hover:underline"
            >
              还有 {questions.length - answeredCount} 题未答 · 跳至下一未答题 →
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 12-Axis Responsive SVG Radar Chart for Kink Spectrum 12
 */
export function Kink12RadarChart({ report }: { report: KinkReport }) {
  const cx = 250;
  const cy = 220;
  const maxR = 138;
  const count = report.scores.length;

  const getPoint = (i: number, radius: number) => {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / count;
    return {
      x: cx + Math.cos(ang) * radius,
      y: cy + Math.sin(ang) * radius,
      cos: Math.cos(ang),
      sin: Math.sin(ang),
    };
  };

  const polygonPoints = report.scores
    .map((s, i) => {
      const pt = getPoint(i, (Math.max(8, s.score) / 100) * maxR);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      viewBox="0 0 500 440"
      className="mx-auto h-auto w-full max-w-[460px]"
      role="img"
      aria-label="12维情趣感官雷达图"
    >
      <defs>
        <radialGradient id="kinkRadarFill" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#FDE6C4" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#E56389" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#8F2246" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      {[0.25, 0.5, 0.75, 1].map((ratio) => {
        const ring = report.scores
          .map((_, i) => {
            const pt = getPoint(i, maxR * ratio);
            return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
          })
          .join(' ');
        return (
          <polygon
            key={ratio}
            points={ring}
            fill="none"
            stroke="rgba(245, 214, 223, 0.14)"
            strokeWidth={ratio === 1 ? 1.2 : 0.9}
          />
        );
      })}

      {report.scores.map((s, i) => {
        const outer = getPoint(i, maxR);
        const labelPt = getPoint(i, maxR + 24);
        const isTop = report.top3.some((t) => t.id === s.id);
        const anchor =
          labelPt.cos > 0.22 ? 'start' : labelPt.cos < -0.22 ? 'end' : 'middle';
        const dy = labelPt.sin > 0.7 ? 12 : labelPt.sin < -0.7 ? -4 : 4;

        return (
          <g key={s.id}>
            <line
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="rgba(245, 214, 223, 0.12)"
              strokeWidth={1}
            />
            <text
              x={labelPt.x}
              y={labelPt.y + dy}
              textAnchor={anchor}
              fill={isTop ? '#FDE6C4' : '#DFC6CE'}
              fontSize={isTop ? 12.5 : 11.5}
              fontWeight={isTop ? 700 : 500}
            >
              {s.label}
            </text>
          </g>
        );
      })}

      <polygon
        points={polygonPoints}
        fill="url(#kinkRadarFill)"
        stroke="#E56389"
        strokeWidth={2.4}
      />

      {report.scores.map((s, i) => {
        const pt = getPoint(i, (Math.max(8, s.score) / 100) * maxR);
        const isTop = report.top3.some((t) => t.id === s.id);
        return (
          <circle
            key={s.id}
            cx={pt.x}
            cy={pt.y}
            r={isTop ? 4.5 : 3}
            fill={isTop ? '#FDE6C4' : '#E56389'}
          />
        );
      })}
    </svg>
  );
}

/**
 * 2D SVG Quadrant Chart for Dual Control (SES Accelerator × SIS Brake)
 */
export function DualControlQuadrantChart({ report }: { report: DualControlReport }) {
  const x0 = 56;
  const y0 = 26;
  const w = 340;
  const h = 276;
  const midX = x0 + w * 0.55;
  const midY = y0 + h * (1 - 0.55);
  const ux = x0 + (report.sesScore / 100) * w;
  const uy = y0 + (1 - report.brakeScore / 100) * h;

  return (
    <svg
      viewBox="0 0 440 350"
      className="mx-auto h-auto w-full max-w-[430px]"
      role="img"
      aria-label="油门与刹车双控象限图"
    >
      <rect
        x={x0}
        y={y0}
        width={w}
        height={h}
        rx={16}
        fill="rgba(255,255,255,0.03)"
        stroke="rgba(245,214,223,0.18)"
        strokeWidth={1.2}
      />

      <line
        x1={midX}
        y1={y0}
        x2={midX}
        y2={y0 + h}
        stroke="rgba(245,214,223,0.22)"
        strokeDasharray="5 5"
      />
      <line
        x1={x0}
        y1={midY}
        x2={x0 + w}
        y2={midY}
        stroke="rgba(245,214,223,0.22)"
        strokeDasharray="5 5"
      />

      {/* Corner Labels */}
      <text x={x0 + 12} y={y0 + 22} fill="#9E828C" fontSize={11} fontWeight={600}>
        高敏守护 · 慢热高刹车
      </text>
      <text
        x={x0 + w - 12}
        y={y0 + 22}
        textAnchor="end"
        fill="#9E828C"
        fontSize={11}
        fontWeight={600}
      >
        冰火拉扯 · 高油门高刹车
      </text>
      <text x={x0 + 12} y={y0 + h - 12} fill="#9E828C" fontSize={11} fontWeight={600}>
        松弛稳燃 · 低油门低刹车
      </text>
      <text
        x={x0 + w - 12}
        y={y0 + h - 12}
        textAnchor="end"
        fill="#9E828C"
        fontSize={11}
        fontWeight={600}
      >
        一触即燃 · 高油门低刹车
      </text>

      {/* Axis labels */}
      <text
        x={x0 + w / 2}
        y={y0 + h + 28}
        textAnchor="middle"
        fill="#F7C5D3"
        fontSize={11.5}
        fontWeight={600}
      >
        SES 兴奋油门（0 → 100）
      </text>
      <text
        x={20}
        y={y0 + h / 2}
        textAnchor="middle"
        fill="#F7C5D3"
        fontSize={11.5}
        fontWeight={600}
        transform={`rotate(-90 20 ${y0 + h / 2})`}
      >
        SIS 心理刹车（0 → 100）
      </text>

      {/* User glowing point */}
      <circle cx={ux} cy={uy} r={20} fill="#E56389" fillOpacity={0.22} />
      <circle cx={ux} cy={uy} r={7.5} fill="#FDE6C4" stroke="#E56389" strokeWidth={2.5} />
      <text
        x={ux > x0 + w - 95 ? ux - 12 : ux + 12}
        y={uy + 4}
        textAnchor={ux > x0 + w - 95 ? 'end' : 'start'}
        fill="#FDF6F8"
        fontSize={11.5}
        fontWeight={700}
      >
        ({report.sesScore}, {report.brakeScore})
      </text>
    </svg>
  );
}
