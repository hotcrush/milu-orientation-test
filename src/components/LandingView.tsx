import {
  ArrowRight,
  Flame,
  HeartHalf,
  LockKey,
  Play,
  SlidersHorizontal,
  Sparkle,
  Wine,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { DIMENSION_META, DIMENSION_ORDER, getQuestionsByMode } from '../data/questions';
import type { DraftSession, GenderIdentity, TestMode } from '../types/assessment';

interface LandingViewProps {
  selectedMode: TestMode;
  selectedGender: GenderIdentity;
  draft: DraftSession | null;
  isFullUnlocked: boolean;
  onSelectMode: (mode: TestMode) => void;
  onSelectGender: (gender: GenderIdentity) => void;
  onStartNew: () => void;
  onResumeDraft: () => void;
}

const GENDER_OPTIONS: { value: GenderIdentity; label: string }[] = [
  { value: 'female', label: '女性' },
  { value: 'male', label: '男性' },
  { value: 'nonbinary', label: '非二元 / 流动' },
  { value: 'undisclosed', label: '暂不透露' },
];

export function LandingView({
  selectedMode,
  selectedGender,
  draft,
  isFullUnlocked,
  onSelectMode,
  onSelectGender,
  onStartNew,
  onResumeDraft,
}: LandingViewProps) {
  const fullTotal = getQuestionsByMode('full').length;
  const quickTotal = getQuestionsByMode('quick').length;
  const draftAnsweredCount = draft ? Object.keys(draft.answers).length : 0;
  const draftTotal = draft ? getQuestionsByMode(draft.mode).length : fullTotal;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
      {/* Split Velvet Hero */}
      <section className="grid grid-cols-1 items-center gap-8 pt-8 pb-16 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#E56389]">
            <Flame size={14} weight="fill" />
            <span>Milu 8-Dimension Profile</span>
          </p>

          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#FDF6F8] sm:text-4xl lg:text-[44px] lg:leading-[1.18]">
            麋鹿八维性偏好测试
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            通过 8 大亲密偏好维度、{fullTotal} 道情境题，量化评估你的主导与臣服光谱、感官敏锐度与关系偏好，匹配专属麋鹿原型。
          </p>

          {/* Velvet Configuration Panel */}
          <div className="velvet-card mt-6 rounded-2xl p-4 sm:p-5">
            <div>
              <label className="block text-xs font-medium text-[#D6B8C2]">
                选择探索深度
              </label>
              <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onSelectMode('full')}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition duration-200 active:scale-[0.99] ${
                    selectedMode === 'full'
                      ? 'border-[#D4456E] bg-[#D4456E]/15 text-[#FDF6F8] shadow-[0_0_24px_rgba(212,69,110,0.18)]'
                      : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#C9AEB8] hover:border-[#D4456E]/40 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-semibold text-[#FDF6F8]">完整深度版</span>
                    <span className="tabular-nums rounded-full bg-[#D4456E] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      {isFullUnlocked ? `${fullTotal} 题` : `${fullTotal} 题 · Pro`}
                    </span>
                  </div>
                  <span className="mt-1.5 text-xs text-[#C4A6B1]">
                    约 6 分钟 · 八维雷达 + 细项热力
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectMode('quick')}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition duration-200 active:scale-[0.99] ${
                    selectedMode === 'quick'
                      ? 'border-[#D4456E] bg-[#D4456E]/15 text-[#FDF6F8] shadow-[0_0_24px_rgba(212,69,110,0.18)]'
                      : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#C9AEB8] hover:border-[#D4456E]/40 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-semibold text-[#FDF6F8]">快速体验版</span>
                    <span className="tabular-nums rounded-full border border-[#F5D6DF]/20 bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-[#F5D6DF]">
                      {quickTotal} 题 · 免费
                    </span>
                  </div>
                  <span className="mt-1.5 text-xs text-[#C4A6B1]">
                    约 2–3 分钟 · 快速定位核心原型
                  </span>
                </button>
              </div>
            </div>

            {/* Gender Calibration */}
            <div className="mt-4">
              <label className="block text-xs font-medium text-[#D6B8C2]">
                自我认同性别（仅用于校准报告语境）
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {GENDER_OPTIONS.map((opt) => {
                  const active = selectedGender === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => onSelectGender(opt.value)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition active:scale-[0.98] ${
                        active
                          ? 'border-[#E56389] bg-[#D4456E]/25 text-[#FDF6F8] shadow-[0_0_16px_rgba(212,69,110,0.22)]'
                          : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#C4A6B1] hover:border-[#D4456E]/40 hover:text-[#FDF6F8]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary CTA Row */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartNew}
                className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:flex-none sm:px-8"
              >
                <span>
                  {selectedMode === 'full'
                    ? isFullUnlocked
                      ? '开始完整版测评'
                      : '解锁并开始完整版（¥9.9 / Pro）'
                    : '免费开始快速版测评'}
                </span>
                <ArrowRight size={17} weight="bold" />
              </button>

              {draft && draftAnsweredCount > 0 && (
                <button
                  type="button"
                  onClick={onResumeDraft}
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#E56389]/50 bg-[#D4456E]/15 px-4 py-3 text-sm font-medium text-[#F7CFD9] transition hover:bg-[#D4456E]/25 active:scale-[0.98]"
                >
                  <Play size={15} weight="fill" />
                  <span className="tabular-nums">
                    继续上次 ({draftAnsweredCount}/{draftTotal})
                  </span>
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {/* Right Nocturnal Editorial Artwork */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="velvet-card relative overflow-hidden rounded-3xl p-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#160D12]">
              <img
                src="/hero-milu-noir.jpg"
                alt="午夜丝绒绯红月光下的麋鹿剪影"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D090C]/75 via-transparent to-[#D4456E]/10" />
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F5D6DF]/15 bg-[#0D090C]/70 px-4 py-2.5 text-xs text-[#EAD3DA] backdrop-blur-md">
                <span>10 种麋鹿性偏好原型 · 一键导出高清海报</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#F291AD]">
                  <LockKey size={14} weight="duotone" />
                  <span>仅本地可见</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Theoretical Framework */}
      <section className="border-t border-[#F5D6DF]/10 py-14">
        <div className="max-w-2xl">
          <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#FDF6F8] sm:text-3xl">
            多维结构拆解
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#BDA0AA] sm:text-base">
            从权力动态、感官唤醒与情绪依恋三个层面，呈现你的亲密关系特征。
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="velvet-card rounded-2xl p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4456E]/18 text-[#F289A7]">
              <SlidersHorizontal size={20} weight="duotone" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#FDF6F8]">
              Dom / Switch / Sub 权力光谱
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#BDA0AA]">
              精确测量你在“掌控引领”与“卸甲臣服”之间的天平落点，识别优雅主导、柔情臣服、自由切换或平等流动型。
            </p>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-[#E56389]/35 bg-gradient-to-br from-[#3A1123] via-[#210D17] to-[#140A10] p-6 shadow-[0_18px_45px_rgba(143,34,70,0.28)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E56389]/25 text-[#F9C6D5]">
              <HeartHalf size={20} weight="duotone" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#FDF6F8]">
              纯爱浪漫 × 感官张力解耦
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#E4C5CF]">
              拆解“灵魂爱意”与“感官热忱”的化学配比，看见你是灵肉共振的炽热派、信任前置的慢热派，还是直觉敏锐的感官派。
            </p>
          </div>

          <div className="velvet-card rounded-2xl p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4456E]/18 text-[#F289A7]">
              <Wine size={20} weight="duotone" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-[#FDF6F8]">
              六大细项热力 &amp; 契合密码
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#BDA0AA]">
              透视前戏氛围、角色扮演、肢体敏感、事后温存（Aftercare）、轻度束缚与安全边界 6 项细粒度指标与最佳匹配原型。
            </p>
          </div>
        </div>
      </section>

      {/* 8 Core Preference Dimensions */}
      <section className="border-t border-[#F5D6DF]/10 py-14">
        <div className="max-w-2xl">
          <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#FDF6F8] sm:text-3xl">
            八大核心性偏好维度
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#BDA0AA] sm:text-base">
            完整版由 {fullTotal} 道交错情境题组成，正反向交叉校准，生成专属八维丝绒雷达图。
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {DIMENSION_ORDER.map((key, idx) => {
            const dim = DIMENSION_META[key];
            return (
              <div
                key={dim.key}
                className="velvet-card flex flex-col justify-between rounded-2xl p-5 transition duration-200 hover:border-[#D4456E]/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="tabular-nums text-xs font-semibold text-[#E56389]">
                      0{idx + 1}
                    </span>
                    <span className="text-[11px] font-medium tracking-wide text-[#9A7D88]">
                      {dim.englishLabel}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-base font-semibold text-[#FDF6F8]">
                    {dim.label}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#BCA0AA] sm:text-sm">
                    {dim.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Quiet Ethical & SSC Footnote */}
      <footer className="mt-4 rounded-2xl border border-[#F5D6DF]/12 bg-white/[0.03] px-6 py-5">
        <div className="flex items-start gap-3">
          <Sparkle size={18} weight="duotone" className="mt-0.5 shrink-0 text-[#E56389]" />
          <p className="text-xs leading-relaxed text-[#B89BA5] sm:text-sm">
            所有健康且迷人的成人亲密探索，均建立在“安全、理智、知情同意（SSC）”的基础之上。本测试仅供成年人自我觉察与伴侣沟通参考，所有数据仅保存于你的当前浏览器本地，绝不上传云端。
          </p>
        </div>
      </footer>
    </main>
  );
}
