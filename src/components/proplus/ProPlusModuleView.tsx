import { useCallback, useEffect, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Cards,
  Check,
  CheckSquare,
  Copy,
  Crown,
  Flame,
  ImageSquare,
  LockSimple,
  PaperPlaneTilt,
  ShieldWarning,
  Shuffle,
  Sparkle,
} from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import {
  calculatePurityReport,
  PURITY_CATEGORY_META,
  PURITY_CATEGORY_ORDER,
  SPICY_DECK_CARDS,
  SPICY_PURITY_ITEMS,
  type DeckHeat,
  type PurityCategory,
  type PurityReport,
  type SpicyDeckCard,
} from '../../data/proPlusModule';
import { openTwitterIntent } from '../../utils/p2pShare';
import { generatePurityXPosterDataUrl } from '../../utils/proPlusPoster';
import { SuitePosterModal } from '../SuitePosterModal';

interface ProPlusModuleViewProps {
  initialReport?: PurityReport | null;
  isProPlus: boolean;
  onRequestUnlock: (reason: string) => void;
  onCompletePurityReport: (report: PurityReport) => void;
  onBackToHub: () => void;
}

const AGE_KEY = 'milu_age_confirmed_18_v1';

const HEAT_TABS: { id: DeckHeat | 'all'; label: string; badge: string }[] = [
  { id: 'warm', label: '微辣 Warm', badge: '15 张' },
  { id: 'spicy', label: '辛辣 Spicy', badge: '15 张 · PRO+' },
  { id: 'wild', label: '高能 Wild', badge: '15 张 · PRO+' },
  { id: 'all', label: '全混洗', badge: '45 张 · PRO+' },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function ProPlusModuleView({
  initialReport,
  isProPlus,
  onRequestUnlock,
  onCompletePurityReport,
  onBackToHub,
}: ProPlusModuleViewProps) {
  const [ageConfirmed, setAgeConfirmed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AGE_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [activeTab, setActiveTab] = useState<'purity' | 'deck'>('purity');

  // --- Purity 60 State ---
  const [purityCat, setPurityCat] = useState<PurityCategory>('flirt');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [purityReport, setPurityReport] = useState<PurityReport | null>(
    initialReport ?? null
  );
  const [posterOpen, setPosterOpen] = useState(false);
  const [copiedTweet, setCopiedTweet] = useState(false);

  // --- Spicy Deck 45 State ---
  const [heatFilter, setHeatFilter] = useState<DeckHeat | 'all'>('warm');
  const [deckOrder, setDeckOrder] = useState<SpicyDeckCard[]>(() =>
    SPICY_DECK_CARDS.filter((c) => c.heat === 'warm')
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [completedCards, setCompletedCards] = useState(0);

  useEffect(() => {
    if (initialReport) {
      setAgeConfirmed(true);
      setActiveTab('purity');
      setPurityReport(initialReport);
    }
  }, [initialReport]);

  const handleConfirmAge = () => {
    try {
      sessionStorage.setItem(AGE_KEY, '1');
    } catch {
      // Ignore
    }
    setAgeConfirmed(true);
  };

  const togglePurityItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGeneratePurity = () => {
    if (!isProPlus) {
      onRequestUnlock(
        '解锁 PRO+（¥39.9）即可查看完整 60 题纯洁度分值报告、导出 X 16:9 双语海报并解锁全部 45 张双人高能抽卡。'
      );
      return;
    }
    const rep = calculatePurityReport(checkedIds);
    setPurityReport(rep);
    onCompletePurityReport(rep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPoster = useCallback(
    (theme: 'velvet' | 'champagne' | 'obsidian', nickname: string) => {
      if (!purityReport) return Promise.resolve('');
      return generatePurityXPosterDataUrl(purityReport, theme, nickname);
    },
    [purityReport]
  );

  const buildXTweetText = (rep: PurityReport) => {
    const site = typeof window !== 'undefined' ? window.location.origin : '';
    return [
      `My 18+ Spicy Purity Score: ${rep.purityScore}/100 (${rep.tierEnglish}) 🥀`,
      `成人 60 题纯洁度测试：${rep.purityScore} 分 · ${rep.tierTitle}（已解锁 ${rep.checkedCount}/60 项）`,
      '',
      `How pure are you? Take the unfiltered test 👇`,
      site,
      '#SpicyPurityTest #MiluProPlus #AdultQuiz',
    ].join('\n');
  };

  const handleSelectHeat = (nextHeat: DeckHeat | 'all') => {
    if (!isProPlus && nextHeat !== 'warm') {
      onRequestUnlock('「辛辣 Spicy」「高能 Wild」与 45 张全混洗牌堆属于 PRO+ 专属权益。');
      return;
    }
    setHeatFilter(nextHeat);
    const pool =
      nextHeat === 'all'
        ? SPICY_DECK_CARDS
        : SPICY_DECK_CARDS.filter((c) => c.heat === nextHeat);
    setDeckOrder(shuffleArray(pool));
    setCardIndex(0);
  };

  const handleNextCard = (markDone: boolean) => {
    if (!isProPlus && cardIndex >= 2) {
      onRequestUnlock('免费体验包含前 3 张微辣卡片，解锁 PRO+ 畅玩全部 45 张三档高能抽卡！');
      return;
    }
    if (markDone) setCompletedCards((c) => c + 1);
    setCardIndex((i) => (i + 1) % deckOrder.length);
  };

  // --- 18+ Age Confirmation Gate ---
  if (!ageConfirmed) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
        <div className="velvet-card rounded-3xl border-[#FDE6C4]/25 p-6 text-center sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D4456E]/20 text-[#FDE6C4]">
            <ShieldWarning size={30} weight="duotone" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-[#FDE6C4] px-3.5 py-1 text-xs font-bold text-[#1B110C]">
            PRO+ · 18+ ADULT EDITION
          </span>
          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-3xl">
            年满 18 周岁成人确认
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#C9AEB8]">
            本专区面向 X（Twitter）及海外成熟受众，包含更直球的成人体验纯洁度自测（60 题）与双人高能真心话/互动抽卡（45 张）。所有内容严格遵守成年人自愿合意（SSC）原则。
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleConfirmAge}
              className="velvet-glow-btn inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white"
            >
              <span>我已年满 18 周岁，进入 PRO+</span>
              <ArrowRight size={16} weight="bold" />
            </button>
            <button
              type="button"
              onClick={onBackToHub}
              className="rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-6 py-3.5 text-sm font-medium text-[#DFC6CE]"
            >
              返回首页
            </button>
          </div>
        </div>
      </main>
    );
  }

  const currentCard = deckOrder[cardIndex] ?? SPICY_DECK_CARDS[0];
  const livePurityPreview = Math.round(
    ((SPICY_PURITY_ITEMS.length - checkedIds.length) / SPICY_PURITY_ITEMS.length) * 100
  );

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-24 sm:px-6 sm:py-10">
        {/* Top Bar + Dual PRO+ Mode Tabs */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1 rounded-full border border-[#F5D6DF]/16 bg-white/[0.04] px-3 py-1.5 text-xs text-[#D6B8C2] hover:text-white"
            >
              <ArrowLeft size={14} weight="bold" />
              <span>首页</span>
            </button>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
              <Crown size={13} weight="fill" />
              <span>PRO+ 18+ · X 进阶版</span>
            </span>
          </div>

          <div className="flex rounded-full border border-[#F5D6DF]/16 bg-white/[0.04] p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('purity')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
                activeTab === 'purity' ? 'bg-[#D4456E] text-white' : 'text-[#C9AEB8]'
              }`}
            >
              <CheckSquare size={15} weight="bold" />
              <span>60 题成人纯洁度</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('deck')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold transition ${
                activeTab === 'deck' ? 'bg-[#D4456E] text-white' : 'text-[#C9AEB8]'
              }`}
            >
              <Cards size={15} weight="bold" />
              <span>45 张双人高能抽卡</span>
            </button>
          </div>
        </div>

        {/* ==================== TAB 1: SPICY PURITY 60 ==================== */}
        {activeTab === 'purity' && (
          <>
            {purityReport ? (
              <div className="space-y-6">
                {/* Purity Result Hero */}
                <section className="relative overflow-hidden rounded-3xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#3D1125] via-[#1B0C15] to-[#10090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-10">
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="text-center lg:col-span-4 lg:text-left">
                      <span className="rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
                        SPICY PURITY SCORE
                      </span>
                      <div className="tabular-nums mt-3 flex items-baseline justify-center gap-2 lg:justify-start">
                        <span className="text-6xl font-bold text-[#FDF6F8] sm:text-7xl">
                          {purityReport.purityScore}
                        </span>
                        <span className="text-lg text-[#BD9DA8]">/ 100</span>
                      </div>
                      <p className="mt-1 text-xs text-[#F289A7]">
                        已勾选 {purityReport.checkedCount} / {purityReport.totalCount} 项 · 大胆度{' '}
                        {purityReport.boldnessScore}%
                      </p>
                    </div>

                    <div className="lg:col-span-8">
                      <p className="text-xs font-semibold tracking-[0.18em] text-[#FDE6C4]">
                        {purityReport.tierEnglish.toUpperCase()}
                      </p>
                      <h1 className="font-editorial mt-2 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
                        {purityReport.tierTitle}
                      </h1>
                      <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9]">
                        {purityReport.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPosterOpen(true)}
                          className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          <ImageSquare size={17} weight="bold" />
                          <span>生成 X 16:9 双语海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTwitterIntent(buildXTweetText(purityReport))}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#100B0E] hover:bg-[#FDE6C4] sm:text-sm"
                        >
                          <PaperPlaneTilt size={15} weight="bold" />
                          <span>去 X 一键发推</span>
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(buildXTweetText(purityReport));
                              setCopiedTweet(true);
                              window.setTimeout(() => setCopiedTweet(false), 2000);
                            } catch {
                              // Ignore
                            }
                          }}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          {copiedTweet ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                          <span>{copiedTweet ? '已复制双语文案' : '复制文案'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                {/* 6 Category Bars */}
                <section className="velvet-card rounded-2xl p-5 sm:p-7">
                  <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
                    六大成人体验维度分布
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {purityReport.categoryStats.map((st) => (
                      <div
                        key={st.category}
                        className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-[#FDF6F8]">{st.label}</span>
                          <span className="tabular-nums font-bold text-[#FDE6C4]">
                            {st.checked}/{st.total} ({st.percent}%)
                          </span>
                        </div>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${st.percent}%` }}
                            transition={{ duration: 0.55 }}
                            className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#FDE6C4]"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setPurityReport(null);
                        setCheckedIds([]);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                    >
                      <ArrowClockwise size={15} weight="bold" />
                      <span>重新勾选 60 题</span>
                    </button>
                  </div>
                </section>
              </div>
            ) : (
              <div>
                <div className="velvet-card rounded-3xl p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h1 className="font-editorial text-xl font-semibold text-[#FDF6F8] sm:text-2xl">
                        成人体验纯洁度清单（60 题 · 勾选经历过的项）
                      </h1>
                      <p className="mt-1 text-xs text-[#BDA0AA]">
                        纯洁度起始 100 分，每勾选 1 项对应扣除相应分值，分数越低代表体验越丰富大胆。
                      </p>
                    </div>
                    <div className="tabular-nums rounded-2xl border border-[#FDE6C4]/30 bg-[#FDE6C4]/10 px-4 py-2 text-right">
                      <div className="text-[11px] text-[#FDE6C4]">当前已选 {checkedIds.length}/60</div>
                      <div className="text-lg font-bold text-[#FDF6F8]">
                        预计纯洁度 {livePurityPreview} 分
                      </div>
                    </div>
                  </div>

                  {/* Category Tabs */}
                  <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                    {PURITY_CATEGORY_ORDER.map((cat) => {
                      const active = cat === purityCat;
                      const catItems = SPICY_PURITY_ITEMS.filter((i) => i.category === cat);
                      const count = catItems.filter((i) => checkedIds.includes(i.id)).length;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setPurityCat(cat)}
                          className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                            active
                              ? 'border-[#E56389] bg-[#D4456E] text-white'
                              : 'border-[#F5D6DF]/14 bg-white/[0.04] text-[#C9AEB8] hover:border-[#D4456E]/45'
                          }`}
                        >
                          {PURITY_CATEGORY_META[cat].label} ({count}/{catItems.length})
                        </button>
                      );
                    })}
                  </div>

                  {/* 10 Checklist Items in Active Category */}
                  <div className="mt-5 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                    {SPICY_PURITY_ITEMS.filter((i) => i.category === purityCat).map((item) => {
                      const checked = checkedIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => togglePurityItem(item.id)}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
                            checked
                              ? 'border-[#E56389] bg-[#D4456E]/22 text-[#FDF6F8]'
                              : 'border-[#F5D6DF]/12 bg-white/[0.025] text-[#DFC6CE] hover:border-[#D4456E]/45'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              checked
                                ? 'border-[#FDE6C4] bg-[#D4456E] text-white'
                                : 'border-[#F5D6DF]/30 bg-transparent'
                            }`}
                          >
                            {checked && <Check size={12} weight="bold" />}
                          </span>
                          <span className="text-xs leading-relaxed sm:text-sm">
                            <span className="tabular-nums mr-1.5 font-semibold text-[#F289A7]">
                              {String(item.order).padStart(2, '0')}.
                            </span>
                            {item.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom Nav & Submit */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 pt-5">
                    {PURITY_CATEGORY_ORDER.indexOf(purityCat) < PURITY_CATEGORY_ORDER.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => {
                          const next =
                            PURITY_CATEGORY_ORDER[PURITY_CATEGORY_ORDER.indexOf(purityCat) + 1];
                          setPurityCat(next);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-4 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                      >
                        <span>
                          下一组：
                          {
                            PURITY_CATEGORY_META[
                              PURITY_CATEGORY_ORDER[PURITY_CATEGORY_ORDER.indexOf(purityCat) + 1]
                            ].label
                          }
                        </span>
                        <ArrowRight size={14} weight="bold" />
                      </button>
                    ) : (
                      <span className="text-xs text-[#9E828C]">已浏览至最后一组</span>
                    )}

                    <button
                      type="button"
                      onClick={handleGeneratePurity}
                      className="velvet-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
                    >
                      {!isProPlus && <LockSimple size={15} weight="bold" />}
                      <span>
                        {isProPlus
                          ? '生成纯洁度报告 & X 16:9 海报'
                          : '解锁 PRO+ 揭晓报告 & X 双语海报'}
                      </span>
                      <ArrowRight size={16} weight="bold" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: 45-CARD SPICY DECK ==================== */}
        {activeTab === 'deck' && (
          <div className="mx-auto max-w-2xl">
            {/* Heat Level Selector */}
            <div className="mb-5 flex flex-wrap justify-center gap-2">
              {HEAT_TABS.map((t) => {
                const active = heatFilter === t.id;
                const locked = !isProPlus && t.id !== 'warm';
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleSelectHeat(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                      active
                        ? 'border-[#FDE6C4] bg-[#D4456E] text-white'
                        : 'border-[#F5D6DF]/14 bg-white/[0.04] text-[#C9AEB8] hover:border-[#D4456E]/50'
                    }`}
                  >
                    {locked && <LockSimple size={12} weight="bold" className="text-[#FDE6C4]" />}
                    <span>{t.label}</span>
                    <span className="opacity-75">({t.badge})</span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Card Canvas */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentCard.id}
                initial={{ opacity: 0, rotateY: -12, scale: 0.96 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: 12, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-[#E56389]/40 bg-gradient-to-br from-[#3D1125] via-[#1C0D16] to-[#12090F] p-7 text-center shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-11"
              >
                <div className="flex items-center justify-between text-xs">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold ${
                      currentCard.type === 'dare'
                        ? 'bg-[#D4456E] text-white'
                        : 'bg-[#FDE6C4] text-[#1B110C]'
                    }`}
                  >
                    {currentCard.type === 'dare' ? (
                      <>
                        <Flame size={13} weight="fill" />
                        <span>互动指令 DARE</span>
                      </>
                    ) : (
                      <>
                        <Sparkle size={13} weight="fill" />
                        <span>直球真心话 TRUTH</span>
                      </>
                    )}
                  </span>

                  <span className="tabular-nums text-[#C9AEB8]">
                    第 {cardIndex + 1} / {deckOrder.length} 张 · 已完成 {completedCards}
                  </span>
                </div>

                <h2 className="font-editorial mt-7 text-2xl font-semibold text-[#FDE6C4] sm:text-3xl">
                  {currentCard.title}
                </h2>

                <p className="font-editorial mx-auto mt-5 max-w-lg text-lg leading-relaxed text-[#FDF6F8] sm:text-xl sm:leading-relaxed">
                  {currentCard.prompt}
                </p>

                <p className="mt-8 text-[11px] text-[#B89BA5]">
                  安全提示：任何一方随时有权说“跳过”或喊安全词，互动须建立在双方完全自愿基础上。
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Deck Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleNextCard(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-5 py-3 text-sm font-semibold text-[#FDF6F8] hover:border-[#D4456E]/55"
              >
                <span>跳过 / 换一张</span>
              </button>

              <button
                type="button"
                onClick={() => handleNextCard(true)}
                className="velvet-glow-btn inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white"
              >
                <Check size={16} weight="bold" />
                <span>完成并抽下一张</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDeckOrder((prev) => shuffleArray(prev));
                  setCardIndex(0);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/16 bg-white/[0.04] px-4 py-3 text-xs font-medium text-[#C9AEB8] hover:text-white"
              >
                <Shuffle size={15} weight="bold" />
                <span>重新洗牌</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {purityReport && (
        <SuitePosterModal
          open={posterOpen}
          title="X 平台 16:9 成人纯洁度双语海报"
          filenamePrefix={`SpicyPurity-${purityReport.purityScore}`}
          renderPoster={renderPoster}
          onClose={() => setPosterOpen(false)}
        />
      )}
    </>
  );
}
