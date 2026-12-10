import { useCallback, useState } from 'react';
import {
  ArrowClockwise,
  CaretDown,
  CaretUp,
  Check,
  Compass,
  Copy,
  Flame,
  Heart,
  ImageSquare,
  Info,
  Sparkle,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { getQuestionsByMode, LIKERT_OPTIONS } from '../data/questions';
import type { AssessmentReport, DimensionKey } from '../types/assessment';
import { buildP2PChallengeUrl, encodeMiluP2PToken } from '../utils/p2pShare';
import { generateMiluViralPoster } from '../utils/viralPosters';
import { ViralShareModal } from './ViralShareModal';
import { PowerDynamicBar } from './charts/PowerDynamicBar';
import { RadarChart } from './charts/RadarChart';
import { SensualMatrixCard } from './charts/SensualMatrixCard';

interface ReportViewProps {
  report: AssessmentReport;
  canExportHd: boolean;
  onRequestUnlock: () => void;
  onRetake: () => void;
  onBackHome: () => void;
}

const GENDER_LABEL: Record<AssessmentReport['gender'], string> = {
  male: '男性',
  female: '女性',
  nonbinary: '非二元 / 流动',
  undisclosed: '未指定',
};

export function ReportView({
  report,
  canExportHd,
  onRequestUnlock,
  onRetake,
  onBackHome,
}: ReportViewProps) {
  const [selectedDim, setSelectedDim] = useState<DimensionKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);

  const questions = getQuestionsByMode(report.mode);

  const renderViralPoster = useCallback(
    (params: {
      format: 'xhs_34' | 'douyin_916' | 'x_169' | 'long';
      theme: 'velvet' | 'champagne' | 'obsidian';
      nickname: string;
    }) => generateMiluViralPoster({ report, ...params }),
    [report]
  );

  const buildChallengeUrl = useCallback(
    (nickname: string) => buildP2PChallengeUrl(encodeMiluP2PToken(report, nickname)),
    [report]
  );

  const handleCopySummary = async () => {
    const dimLines = report.dimensions
      .map((d) => `· ${d.label}：${d.score}分（${d.levelLabel}）`)
      .join('\n');

    const text = [
      `【麋鹿性偏好测试 · ${report.mode === 'full' ? '完整版' : '快速版'}报告】`,
      `专属原型：${report.archetype.deerName} · ${report.archetype.title}`,
      `权力倾向：${report.powerDynamic.label}`,
      `灵肉象限：${report.sensualQuadrant.label}`,
      `最佳契合：${report.archetype.bestMatch}`,
      `核心概括：${report.archetype.summary}`,
      '',
      '八大性偏好维度得分：',
      dimLines,
      '',
      '（结果仅供成年人自我觉察与亲密沟通参考）',
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-32 sm:px-6 sm:py-12 md:pb-24">
        {/* Midnight Velvet Crimson Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-[#E56389]/30 bg-gradient-to-br from-[#3A1023] via-[#1C0C15] to-[#11090E] p-5 text-white shadow-[0_24px_65px_rgba(143,34,70,0.32)] sm:p-10"
        >
          <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-[#D4456E]/25 blur-3xl" />

          <div className="relative flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#D4456E] px-3.5 py-1 text-xs font-semibold text-white shadow-[0_4px_16px_rgba(212,69,110,0.45)]">
                {report.archetype.roleTag}
              </span>
              <span className="rounded-full border border-[#F5D6DF]/16 bg-white/8 px-3 py-1 text-xs text-[#E8CDD6]">
                {report.mode === 'full'
                  ? `完整 ${report.totalCount} 题报告`
                  : `速测 ${report.totalCount} 题报告`}
              </span>
              <span className="rounded-full border border-[#F5D6DF]/16 bg-white/8 px-3 py-1 text-xs text-[#E8CDD6]">
                语境：{GENDER_LABEL[report.gender]}
              </span>
            </div>

            <span className="tabular-nums text-xs text-[#BD9DA8]">
              {new Date(report.createdAt).toLocaleString('zh-CN', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          <div className="relative mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-[11px] font-medium tracking-[0.18em] text-[#F289A7] sm:text-xs">
                {report.archetype.englishSubtitle}
              </p>
              <h1 className="font-editorial mt-2 text-2xl font-semibold tracking-tight text-[#FDF6F8] sm:text-4xl">
                {report.archetype.deerName} · {report.archetype.title}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9] sm:text-base">
                {report.archetype.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {report.archetype.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[#F5D6DF]/20 bg-white/8 px-3.5 py-1 text-xs font-medium text-[#F8DCE4]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2.5 lg:col-span-4 lg:justify-end">
              <button
                type="button"
                onClick={() => setPosterOpen(true)}
                className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 py-3 text-xs font-semibold text-white transition active:scale-[0.98] sm:flex-none sm:py-2.5 sm:text-sm"
              >
                <ImageSquare size={17} weight="bold" />
                <span>一键生成分享海报</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-3 text-xs font-semibold text-[#FDF6F8] transition hover:bg-white/16 active:scale-[0.98] sm:py-2.5 sm:text-sm"
              >
                {copied ? (
                  <>
                    <Check size={16} weight="bold" className="text-[#F289A7]" />
                    <span>已复制摘要</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} weight="bold" />
                    <span>复制摘要</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.section>

        {/* Primary Visual Analytics */}
        <section className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="velvet-card rounded-2xl p-4 sm:p-6 lg:col-span-5">
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-base font-semibold text-[#FDF6F8]">八维性偏好丝绒雷达图</h2>
              <span className="text-xs text-[#9E828C]">点击节点高亮解读</span>
            </div>
            <RadarChart
              dimensions={report.dimensions}
              activeKey={selectedDim}
              onSelectDimension={(key) =>
                setSelectedDim((prev) => (prev === key ? null : key))
              }
            />
          </div>

          <div className="flex flex-col gap-5 lg:col-span-7">
            <PowerDynamicBar powerDynamic={report.powerDynamic} />

            <div className="velvet-card flex-1 rounded-2xl p-5 sm:p-6">
              <div className="flex items-center gap-2 text-[#F289A7]">
                <Sparkle size={18} weight="duotone" />
                <h2 className="text-base font-semibold text-[#FDF6F8]">原型深度画像与升温密码</h2>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#DFC6CE] sm:text-[15px]">
                {report.archetype.deepAnalysis}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F289A7]">
                    <Flame size={15} weight="duotone" />
                    <span>亲密升温开关</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C9AEB8]">
                    {report.archetype.chemistryTip}
                  </p>
                </div>
                <div className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F289A7]">
                    <Heart size={15} weight="duotone" />
                    <span>高契合搭档原型</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#C9AEB8]">
                    {report.archetype.bestMatch}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Romance x Sensuality Quadrant + 6 Sub-Traits */}
        <section className="mt-5">
          <SensualMatrixCard
            sensualQuadrant={report.sensualQuadrant}
            subTraits={report.subTraits}
          />
        </section>

        {/* 8 Dimensions Detailed Breakdown */}
        <section className="mt-9">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-editorial text-xl font-semibold tracking-tight text-[#FDF6F8]">
              八大维度量化解读
            </h2>
            {selectedDim && (
              <button
                type="button"
                onClick={() => setSelectedDim(null)}
                className="text-xs font-medium text-[#F289A7] hover:underline"
              >
                取消高亮筛选
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {report.dimensions.map((dim) => {
              const isHighlighted = selectedDim === dim.key;
              return (
                <div
                  key={dim.key}
                  onClick={() =>
                    setSelectedDim((prev) => (prev === dim.key ? null : dim.key))
                  }
                  className={`velvet-card cursor-pointer rounded-2xl p-5 transition ${
                    isHighlighted
                      ? 'border-[#E56389] ring-2 ring-[#D4456E]/35'
                      : 'hover:border-[#D4456E]/45'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#FDF6F8] sm:text-base">
                      {dim.label}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-[#D4456E]/22 px-2.5 py-0.5 text-xs font-semibold text-[#F7C5D3]">
                        {dim.levelLabel}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-[#FDF6F8]">
                        {dim.score}
                        <span className="text-xs font-normal text-[#9E828C]">/100</span>
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${dim.score}%` }}
                      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#F289A7]"
                    />
                  </div>

                  <p className="mt-3 text-xs leading-relaxed text-[#C4A6B1] sm:text-sm">
                    {dim.interpretation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Personalized Self-Discovery Guidance */}
        <section className="velvet-card mt-9 rounded-2xl p-5 sm:p-8">
          <div className="flex items-center gap-2">
            <Compass size={20} weight="duotone" className="text-[#E56389]" />
            <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
              私密沟通与安全边界建议（SSC 原则）
            </h2>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {report.personalizedAdvice.map((tip, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4"
              >
                <span className="tabular-nums inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#D4456E]/22 text-xs font-bold text-[#F7C5D3]">
                  0{idx + 1}
                </span>
                <p className="mt-3 text-xs leading-relaxed text-[#D8BFC7] sm:text-sm">
                  {tip}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Collapsible Full Answer Audit Trail */}
        <section className="velvet-card mt-6 overflow-hidden rounded-2xl">
          <button
            type="button"
            onClick={() => setShowAnswers((v) => !v)}
            className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-white/[0.03] sm:px-6"
          >
            <div>
              <h2 className="text-sm font-semibold text-[#FDF6F8] sm:text-base">
                查看本次全部答题记录（{report.answeredCount} 题）
              </h2>
              <p className="mt-0.5 text-xs text-[#9E828C]">
                可核对每一道情境题的选择与对应态度评分
              </p>
            </div>
            {showAnswers ? (
              <CaretUp size={18} weight="bold" className="text-[#E56389]" />
            ) : (
              <CaretDown size={18} weight="bold" className="text-[#C4A6B1]" />
            )}
          </button>

          {showAnswers && (
            <div className="divide-y divide-[#F5D6DF]/10 border-t border-[#F5D6DF]/10 px-5 py-2 sm:px-6">
              {questions.map((q, idx) => {
                const val = report.answers[q.id];
                const opt = LIKERT_OPTIONS.find((o) => o.value === val);
                return (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                  >
                    <p className="text-xs leading-relaxed text-[#DFC6CE] sm:text-sm">
                      <span className="tabular-nums mr-2 font-semibold text-[#E56389]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {q.text}
                    </p>
                    <span className="shrink-0 self-start rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3] sm:self-center">
                      {opt ? `${opt.value} · ${opt.label}` : '未作答'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Bottom Actions & Ethical Disclaimer */}
        <section className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-[#F5D6DF]/12 bg-white/[0.03] p-5 sm:flex-row sm:p-6">
          <div className="flex items-start gap-3">
            <Info size={18} weight="duotone" className="mt-0.5 shrink-0 text-[#E56389]" />
            <p className="max-w-xl text-xs leading-relaxed text-[#B89BA5]">
              亲密偏好会随伴侣契合度与人生阶段自然流动。本报告仅供成年人自我探索与伴侣间坦诚沟通参考，一切实践请严格遵循“安全、理智、知情同意”原则。
            </p>
          </div>

          <div className="flex w-full shrink-0 items-center justify-end gap-2.5 sm:w-auto">
            <button
              type="button"
              onClick={onBackHome}
              className="flex-1 rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-[#FDF6F8] transition hover:border-[#D4456E]/50 hover:bg-[#D4456E]/15 active:scale-[0.98] sm:flex-none sm:text-sm"
            >
              返回首页
            </button>
            <button
              type="button"
              onClick={onRetake}
              className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white transition active:scale-[0.98] sm:flex-none sm:text-sm"
            >
              <ArrowClockwise size={16} weight="bold" />
              <span>重新探索</span>
            </button>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Share Dock */}
      <div className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-[#F5D6DF]/14 bg-[#0D090C]/90 px-4 pt-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPosterOpen(true)}
            className="velvet-glow-btn flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white active:scale-[0.98]"
          >
            <ImageSquare size={18} weight="bold" />
            <span>一键生成分享海报</span>
          </button>
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex items-center justify-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-4 py-3 text-xs font-semibold text-[#FDF6F8] active:scale-[0.98]"
          >
            {copied ? (
              <>
                <Check size={16} weight="bold" className="text-[#F289A7]" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy size={16} weight="bold" />
                <span>复制</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Multi-Platform Viral Share Studio Modal */}
      <ViralShareModal
        open={posterOpen}
        moduleTitle="麋鹿八维性偏好原型测试"
        headline={`${report.archetype.deerName} · ${report.archetype.title}（${report.archetype.roleTag}）`}
        highlights={report.archetype.tags.join(' / ')}
        filenamePrefix={`麋鹿性偏好-${report.archetype.deerName}`}
        canExportHd={canExportHd}
        onRequestUnlock={onRequestUnlock}
        buildChallengeUrl={buildChallengeUrl}
        renderPoster={renderViralPoster}
        onClose={() => setPosterOpen(false)}
      />
    </>
  );
}
