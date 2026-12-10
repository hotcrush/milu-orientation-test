import { useCallback, useEffect, useMemo, useState } from 'react';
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
  Gauge,
  ImageSquare,
  LockSimple,
  MoonStars,
  PaperPlaneTilt,
  ShieldWarning,
  Shuffle,
  Sparkle,
  Target,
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
import {
  calculateDarkChemReport,
  calculateDualControlReport,
  calculateKinkReport,
  DARK_CHEM_QUESTIONS,
  DUAL_CONTROL_QUESTIONS,
  KINK_DIMS,
  KINK_QUESTIONS,
  type DarkChemReport,
  type DualControlReport,
  type KinkReport,
} from '../../data/proPlusExtraModules';
import type { LikertValue } from '../../types/assessment';
import { openTwitterIntent } from '../../utils/p2pShare';
import {
  generateDarkChemXPosterDataUrl,
  generateDualControlXPosterDataUrl,
  generateKink12XPosterDataUrl,
  generatePurityXPosterDataUrl,
} from '../../utils/proPlusPoster';
import type { PosterThemeId } from '../../utils/exportCard';
import { SuitePosterModal } from '../SuitePosterModal';
import {
  DualControlQuadrantChart,
  Kink12RadarChart,
  ProPlusQuizPanel,
  type SimpleQuizQuestion,
} from './ProPlusQuizPanel';

interface ProPlusModuleViewProps {
  initialReport?: PurityReport | null;
  isProPlus: boolean;
  onRequestUnlock: (reason: string) => void;
  onCompletePurityReport: (report: PurityReport) => void;
  onBackToHub: () => void;
}

type ProPlusTab = 'purity' | 'kink' | 'dual' | 'dark' | 'deck';
type PosterKind = 'purity' | 'kink' | 'dual' | 'dark' | null;

const AGE_KEY = 'milu_age_confirmed_18_v1';

const PROPLUS_TABS: { id: ProPlusTab; label: string; count: string }[] = [
  { id: 'purity', label: '纯洁度清单', count: '60 题' },
  { id: 'kink', label: '12 维情趣雷达', count: '36 题' },
  { id: 'dual', label: '油门×刹车双控', count: '24 题' },
  { id: 'dark', label: '暗黑依恋化学', count: '24 题' },
  { id: 'deck', label: '双人高能抽卡', count: '45 张' },
];

const HEAT_TABS: { id: DeckHeat | 'all'; label: string; badge: string }[] = [
  { id: 'warm', label: '微辣 Warm', badge: '15 张' },
  { id: 'spicy', label: '辛辣 Spicy', badge: '15 张 · PRO+' },
  { id: 'wild', label: '高能 Wild', badge: '15 张 · PRO+' },
  { id: 'all', label: '全混洗', badge: '45 张 · PRO+' },
];

const DUAL_AXIS_LABELS = {
  ses: 'SES 兴奋油门',
  sis1: 'SIS-1 表现分心刹车',
  sis2: 'SIS-2 风险后果刹车',
} as const;

const DARK_DIM_LABELS = {
  game: '情绪推拉与博弈欲',
  possess: '危险占有与独占欲',
  drama: '戏剧张力与危险吸引',
  detachment: '高冷抽离与防备力',
} as const;

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function TabIcon({ id }: { id: ProPlusTab }) {
  switch (id) {
    case 'purity':
      return <CheckSquare size={15} weight="bold" />;
    case 'kink':
      return <Target size={15} weight="bold" />;
    case 'dual':
      return <Gauge size={15} weight="bold" />;
    case 'dark':
      return <MoonStars size={15} weight="bold" />;
    case 'deck':
      return <Cards size={15} weight="bold" />;
  }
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

  const [activeTab, setActiveTab] = useState<ProPlusTab>('purity');
  const [posterKind, setPosterKind] = useState<PosterKind>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // --- 1. Purity 60 State ---
  const [purityCat, setPurityCat] = useState<PurityCategory>('flirt');
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [purityReport, setPurityReport] = useState<PurityReport | null>(
    initialReport ?? null
  );

  // --- 2. Kink 12 State ---
  const [kinkAnswers, setKinkAnswers] = useState<Record<string, LikertValue>>({});
  const [kinkReport, setKinkReport] = useState<KinkReport | null>(null);

  // --- 3. Dual Control State ---
  const [dualAnswers, setDualAnswers] = useState<Record<string, LikertValue>>({});
  const [dualReport, setDualReport] = useState<DualControlReport | null>(null);

  // --- 4. Dark Chemistry State ---
  const [darkAnswers, setDarkAnswers] = useState<Record<string, LikertValue>>({});
  const [darkReport, setDarkReport] = useState<DarkChemReport | null>(null);

  // --- 5. Spicy Deck 45 State ---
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

  const kinkQuizItems: SimpleQuizQuestion[] = useMemo(() => {
    const dimMap = Object.fromEntries(KINK_DIMS.map((d) => [d.id, d.label]));
    return KINK_QUESTIONS.map((q) => ({
      id: q.id,
      order: q.order,
      text: q.text,
      tag: dimMap[q.dim] ?? q.dim,
    }));
  }, []);

  const dualQuizItems: SimpleQuizQuestion[] = useMemo(
    () =>
      DUAL_CONTROL_QUESTIONS.map((q) => ({
        id: q.id,
        order: q.order,
        text: q.text,
        tag: DUAL_AXIS_LABELS[q.axis],
      })),
    []
  );

  const darkQuizItems: SimpleQuizQuestion[] = useMemo(
    () =>
      DARK_CHEM_QUESTIONS.map((q) => ({
        id: q.id,
        order: q.order,
        text: q.text,
        tag: DARK_DIM_LABELS[q.dim],
      })),
    []
  );

  const handleConfirmAge = () => {
    try {
      sessionStorage.setItem(AGE_KEY, '1');
    } catch {
      // Ignore
    }
    setAgeConfirmed(true);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      // Ignore
    }
  };

  const togglePurityItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleGeneratePurity = () => {
    if (!isProPlus) {
      onRequestUnlock(
        '解锁 PRO+（¥39.9）即可查看全部 5 项 18+ 成人测评完整报告与 X 16:9 双语海报，并畅玩全部 45 张高能抽卡。'
      );
      return;
    }
    const rep = calculatePurityReport(checkedIds);
    setPurityReport(rep);
    onCompletePurityReport(rep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateKink = () => {
    if (!isProPlus) {
      onRequestUnlock('解锁 PRO+（¥39.9）即可查看完整 12 维情趣感官雷达报告与 X 16:9 双语海报。');
      return;
    }
    setKinkReport(calculateKinkReport(kinkAnswers));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateDual = () => {
    if (!isProPlus) {
      onRequestUnlock('解锁 PRO+（¥39.9）即可查看油门×刹车双控象限图报告与 X 16:9 双语海报。');
      return;
    }
    setDualReport(calculateDualControlReport(dualAnswers));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateDark = () => {
    if (!isProPlus) {
      onRequestUnlock('解锁 PRO+（¥39.9）即可查看暗黑依恋化学完整报告与 X 16:9 双语海报。');
      return;
    }
    setDarkReport(calculateDarkChemReport(darkAnswers));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPoster = useCallback(
    (theme: PosterThemeId, nickname: string) => {
      if (posterKind === 'purity' && purityReport) {
        return generatePurityXPosterDataUrl(purityReport, theme, nickname);
      }
      if (posterKind === 'kink' && kinkReport) {
        return generateKink12XPosterDataUrl(kinkReport, theme, nickname);
      }
      if (posterKind === 'dual' && dualReport) {
        return generateDualControlXPosterDataUrl(dualReport, theme, nickname);
      }
      if (posterKind === 'dark' && darkReport) {
        return generateDarkChemXPosterDataUrl(darkReport, theme, nickname);
      }
      return Promise.resolve('');
    },
    [posterKind, purityReport, kinkReport, dualReport, darkReport]
  );

  const posterMeta = useMemo(() => {
    if (posterKind === 'purity' && purityReport) {
      return {
        title: 'X 平台 16:9 成人纯洁度双语海报',
        prefix: `SpicyPurity-${purityReport.purityScore}`,
      };
    }
    if (posterKind === 'kink' && kinkReport) {
      return {
        title: 'X 平台 16:9 12 维情趣雷达海报',
        prefix: `Kink12-${kinkReport.top3[0].id}`,
      };
    }
    if (posterKind === 'dual' && dualReport) {
      return {
        title: 'X 平台 16:9 油门×刹车双控海报',
        prefix: `DualControl-SES${dualReport.sesScore}-SIS${dualReport.brakeScore}`,
      };
    }
    if (posterKind === 'dark' && darkReport) {
      return {
        title: 'X 平台 16:9 暗黑依恋化学海报',
        prefix: `DarkChemistry-${darkReport.darkIndex}`,
      };
    }
    return null;
  }, [posterKind, purityReport, kinkReport, dualReport, darkReport]);

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : '';

  const buildPurityTweet = (rep: PurityReport) =>
    [
      `My 18+ Spicy Purity Score: ${rep.purityScore}/100 (${rep.tierEnglish}) 🥀`,
      `成人 60 题纯洁度测试：${rep.purityScore} 分 · ${rep.tierTitle}（已解锁 ${rep.checkedCount}/60 项）`,
      '',
      `How pure are you? Take the unfiltered test 👇`,
      siteOrigin,
      '#SpicyPurityTest #MiluProPlus #AdultQuiz',
    ].join('\n');

  const buildKinkTweet = (rep: KinkReport) =>
    [
      `My Top 3 Kink Spectrum Triggers: ${rep.top3
        .map((t) => `${t.english} (${t.score}%)`)
        .join(' · ')} 🔥`,
      `12 维情趣雷达最高开关：${rep.top3
        .map((t) => `${t.label} ${t.score}%`)
        .join(' / ')}`,
      '',
      `Map your 12 sensory triggers 👇`,
      siteOrigin,
      '#KinkSpectrum12 #MiluProPlus',
    ].join('\n');

  const buildDualTweet = (rep: DualControlReport) =>
    [
      `My Dual Control Profile: ${rep.quadrantEnglish} (Gas ${rep.sesScore} / Brake ${rep.brakeScore}) ⚡`,
      `油门×刹车双控模型：${rep.quadrantTitle}（兴奋油门 ${rep.sesScore} · 心理刹车 ${rep.brakeScore}）`,
      '',
      `Test your SES Accelerator × SIS Brake 👇`,
      siteOrigin,
      '#DualControlTest #MiluProPlus',
    ].join('\n');

  const buildDarkTweet = (rep: DarkChemReport) =>
    [
      `My Dark Chemistry Index: ${rep.darkIndex}/100 · ${rep.archetypeEnglish} 🖤`,
      `暗黑依恋化学测评：${rep.darkIndex} 分 · ${rep.archetypeTitle}`,
      '',
      `Check your Dark Chemistry & Attachment Tension 👇`,
      siteOrigin,
      '#DarkChemistry #MiluProPlus',
    ].join('\n');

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
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#C9AEB8]">
            本专区面向 X（Twitter）及海外成熟受众，内置 5 套进阶项目：60 题成人纯洁度、36 题 12 维情趣雷达、24 题油门×刹车双控、24 题暗黑依恋化学与 45 张双人高能抽卡。所有内容严格遵守成年人自愿合意（SSC）原则。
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
        {/* Top Bar */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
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
              <span>PRO+ 18+ · 5 项成人进阶合集</span>
            </span>
          </div>

          <span className="text-xs text-[#BDA0AA]">
            共 144 道测评题 + 45 张双人抽卡 · 均支持 X 16:9 双语海报
          </span>
        </div>

        {/* 5-Project Selector Strip */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-1.5">
          {PROPLUS_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? 'border-[#FDE6C4] bg-[#D4456E] text-white shadow-[0_6px_22px_rgba(212,69,110,0.35)]'
                    : 'border-[#F5D6DF]/14 bg-white/[0.04] text-[#C9AEB8] hover:border-[#D4456E]/50 hover:text-white'
                }`}
              >
                <TabIcon id={tab.id} />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-black/25 text-[#FDE6C4]' : 'bg-white/8 text-[#BDA0AA]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* ==================== TAB 1: SPICY PURITY 60 ==================== */}
        {activeTab === 'purity' && (
          <>
            {purityReport ? (
              <div className="space-y-6">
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
                          onClick={() => setPosterKind('purity')}
                          className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          <ImageSquare size={17} weight="bold" />
                          <span>生成 X 16:9 双语海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTwitterIntent(buildPurityTweet(purityReport))}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#100B0E] hover:bg-[#FDE6C4] sm:text-sm"
                        >
                          <PaperPlaneTilt size={15} weight="bold" />
                          <span>去 X 一键发推</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText('purity', buildPurityTweet(purityReport))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          {copiedKey === 'purity' ? (
                            <Check size={15} weight="bold" />
                          ) : (
                            <Copy size={15} weight="bold" />
                          )}
                          <span>{copiedKey === 'purity' ? '已复制双语文案' : '复制文案'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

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
            )}
          </>
        )}

        {/* ==================== TAB 2: KINK SPECTRUM 12 (36Q) ==================== */}
        {activeTab === 'kink' && (
          <>
            {kinkReport ? (
              <div className="space-y-6">
                <section className="rounded-3xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#3D1125] via-[#1B0C15] to-[#10090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-9">
                  <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <span className="rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
                        KINK SPECTRUM 12 · 12 维情趣雷达
                      </span>
                      <h1 className="font-editorial mt-3 text-2xl font-semibold text-[#FDF6F8] sm:text-3xl">
                        {kinkReport.headline}
                      </h1>
                      <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9]">
                        {kinkReport.summary}
                      </p>

                      <div className="mt-5 space-y-2.5">
                        {kinkReport.top3.map((item, idx) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between rounded-xl border border-[#FDE6C4]/25 bg-black/25 px-4 py-2.5 text-sm"
                          >
                            <span className="flex items-center gap-2.5">
                              <span className="tabular-nums font-bold text-[#FDE6C4]">
                                0{idx + 1}
                              </span>
                              <span className="font-semibold text-[#FDF6F8]">{item.label}</span>
                              <span className="hidden text-xs text-[#BDA0AA] sm:inline">
                                {item.english}
                              </span>
                            </span>
                            <span className="tabular-nums font-bold text-[#FDE6C4]">
                              {item.score}%
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPosterKind('kink')}
                          className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          <ImageSquare size={17} weight="bold" />
                          <span>生成 X 16:9 雷达海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTwitterIntent(buildKinkTweet(kinkReport))}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#100B0E] hover:bg-[#FDE6C4] sm:text-sm"
                        >
                          <PaperPlaneTilt size={15} weight="bold" />
                          <span>去 X 一键发推</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText('kink', buildKinkTweet(kinkReport))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          {copiedKey === 'kink' ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedKey === 'kink' ? '已复制' : '复制文案'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <Kink12RadarChart report={kinkReport} />
                    </div>
                  </div>
                </section>

                <section className="velvet-card rounded-2xl p-5 sm:p-7">
                  <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
                    全部 12 项感官与情趣维度明细
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {[...kinkReport.scores]
                      .sort((a, b) => b.score - a.score)
                      .map((dim) => (
                        <div
                          key={dim.id}
                          className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4"
                        >
                          <div className="flex items-center justify-between text-xs sm:text-sm">
                            <span className="font-semibold text-[#FDF6F8]">
                              {dim.label}{' '}
                              <span className="text-[11px] font-normal text-[#9E828C]">
                                {dim.english}
                              </span>
                            </span>
                            <span className="tabular-nums font-bold text-[#FDE6C4]">
                              {dim.score}%
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#FDE6C4]"
                              style={{ width: `${dim.score}%` }}
                            />
                          </div>
                          <p className="mt-2 text-xs leading-relaxed text-[#C9AEB8]">{dim.note}</p>
                        </div>
                      ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setKinkReport(null);
                        setKinkAnswers({});
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                    >
                      <ArrowClockwise size={15} weight="bold" />
                      <span>重测 12 维情趣雷达</span>
                    </button>
                  </div>
                </section>
              </div>
            ) : (
              <ProPlusQuizPanel
                title="12 维情趣感官雷达（36 题）"
                subtitle="覆盖声控喘息、镜面光影、咬痕留印、蒙眼失控、冰火温差、夸奖瘾、强势言语、延迟控场、半开放紧张感、私密材质、剧情扮演与事后温存。"
                questions={kinkQuizItems}
                answers={kinkAnswers}
                isProPlus={isProPlus}
                onAnswer={(id, val) => setKinkAnswers((prev) => ({ ...prev, [id]: val }))}
                onSubmit={handleGenerateKink}
                submitLabel="生成 12 维情趣雷达 & X 海报"
                lockedSubmitLabel="解锁 PRO+ 揭晓 12 维雷达"
              />
            )}
          </>
        )}

        {/* ==================== TAB 3: DUAL CONTROL (24Q) ==================== */}
        {activeTab === 'dual' && (
          <>
            {dualReport ? (
              <div className="space-y-6">
                <section className="rounded-3xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#3D1125] via-[#1B0C15] to-[#10090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-9">
                  <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-6">
                      <span className="rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
                        DUAL CONTROL · SES × SIS
                      </span>
                      <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-[#F289A7]">
                        {dualReport.quadrantEnglish.toUpperCase()}
                      </p>
                      <h1 className="font-editorial mt-1.5 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
                        {dualReport.quadrantTitle}
                      </h1>
                      <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9]">
                        {dualReport.summary}
                      </p>

                      <div className="mt-5 space-y-3">
                        {[
                          { label: 'SES 兴奋油门', val: dualReport.sesScore, color: 'bg-[#E56389]' },
                          {
                            label: 'SIS-1 表现分心刹车',
                            val: dualReport.sis1Score,
                            color: 'bg-[#D99B6C]',
                          },
                          {
                            label: 'SIS-2 风险后果刹车',
                            val: dualReport.sis2Score,
                            color: 'bg-[#9D8AE5]',
                          },
                        ].map((m) => (
                          <div key={m.label}>
                            <div className="flex justify-between text-xs">
                              <span className="text-[#DFC6CE]">{m.label}</span>
                              <span className="tabular-nums font-bold text-[#FDE6C4]">
                                {m.val} / 100
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                              <div
                                className={`h-full rounded-full ${m.color}`}
                                style={{ width: `${m.val}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPosterKind('dual')}
                          className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          <ImageSquare size={17} weight="bold" />
                          <span>生成 X 16:9 象限海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTwitterIntent(buildDualTweet(dualReport))}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#100B0E] hover:bg-[#FDE6C4] sm:text-sm"
                        >
                          <PaperPlaneTilt size={15} weight="bold" />
                          <span>去 X 一键发推</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText('dual', buildDualTweet(dualReport))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          {copiedKey === 'dual' ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedKey === 'dual' ? '已复制' : '复制文案'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-6">
                      <DualControlQuadrantChart report={dualReport} />
                    </div>
                  </div>
                </section>

                <section className="velvet-card rounded-2xl p-5 sm:p-7">
                  <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
                    专属调校建议（油门踩法 × 刹车松绑）
                  </h2>
                  <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {dualReport.advice.map((tip, idx) => (
                      <div
                        key={tip}
                        className="rounded-xl border border-[#F5D6DF]/12 bg-white/[0.03] p-4 text-sm leading-relaxed text-[#DFC6CE]"
                      >
                        <span className="mb-1.5 inline-block text-xs font-bold text-[#FDE6C4]">
                          建议 0{idx + 1}
                        </span>
                        <p>{tip}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDualReport(null);
                        setDualAnswers({});
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                    >
                      <ArrowClockwise size={15} weight="bold" />
                      <span>重测油门×刹车双控</span>
                    </button>
                  </div>
                </section>
              </div>
            ) : (
              <ProPlusQuizPanel
                title="情欲油门 × 心理刹车双控测评（24 题）"
                subtitle="基于经典性心理双控模型（Dual Control Model），量化你的兴奋油门（SES）与表现分心刹车（SIS-1）、风险后果刹车（SIS-2）。"
                questions={dualQuizItems}
                answers={dualAnswers}
                isProPlus={isProPlus}
                onAnswer={(id, val) => setDualAnswers((prev) => ({ ...prev, [id]: val }))}
                onSubmit={handleGenerateDual}
                submitLabel="生成油门×刹车象限报告"
                lockedSubmitLabel="解锁 PRO+ 揭晓双控报告"
              />
            )}
          </>
        )}

        {/* ==================== TAB 4: DARK CHEMISTRY (24Q) ==================== */}
        {activeTab === 'dark' && (
          <>
            {darkReport ? (
              <div className="space-y-6">
                <section className="rounded-3xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#3D1125] via-[#1B0C15] to-[#10090E] p-6 text-white shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-10">
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="text-center lg:col-span-4 lg:text-left">
                      <span className="rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
                        DARK CHEMISTRY INDEX
                      </span>
                      <div className="tabular-nums mt-3 flex items-baseline justify-center gap-2 lg:justify-start">
                        <span className="text-6xl font-bold text-[#FDF6F8] sm:text-7xl">
                          {darkReport.darkIndex}
                        </span>
                        <span className="text-lg text-[#BD9DA8]">/ 100</span>
                      </div>
                      <p className="mt-1 text-xs text-[#F289A7]">暗黑吸引力与关系张力综合指数</p>
                    </div>

                    <div className="lg:col-span-8">
                      <p className="text-xs font-semibold tracking-[0.18em] text-[#FDE6C4]">
                        {darkReport.archetypeEnglish.toUpperCase()}
                      </p>
                      <h1 className="font-editorial mt-2 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
                        {darkReport.archetypeTitle}
                      </h1>
                      <p className="mt-3 text-sm leading-relaxed text-[#E9D1D9]">
                        {darkReport.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-2.5">
                        <button
                          type="button"
                          onClick={() => setPosterKind('dark')}
                          className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          <ImageSquare size={17} weight="bold" />
                          <span>生成 X 16:9 双语海报</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openTwitterIntent(buildDarkTweet(darkReport))}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#100B0E] hover:bg-[#FDE6C4] sm:text-sm"
                        >
                          <PaperPlaneTilt size={15} weight="bold" />
                          <span>去 X 一键发推</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => copyText('dark', buildDarkTweet(darkReport))}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white sm:text-sm"
                        >
                          {copiedKey === 'dark' ? <Check size={15} /> : <Copy size={15} />}
                          <span>{copiedKey === 'dark' ? '已复制' : '复制文案'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="velvet-card rounded-2xl p-5 sm:p-7">
                  <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
                    暗黑依恋四维张力剖析
                  </h2>
                  <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                    {darkReport.dimensions.map((d) => (
                      <div
                        key={d.id}
                        className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-4"
                      >
                        <div className="flex items-center justify-between text-xs sm:text-sm">
                          <span className="font-semibold text-[#FDF6F8]">{d.label}</span>
                          <span className="tabular-nums font-bold text-[#FDE6C4]">
                            {d.score}%
                          </span>
                        </div>
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#8F2246] via-[#D4456E] to-[#FDE6C4]"
                            style={{ width: `${d.score}%` }}
                          />
                        </div>
                        <p className="mt-2.5 text-xs leading-relaxed text-[#C9AEB8]">{d.note}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 rounded-xl border border-[#E56389]/30 bg-[#D4456E]/12 p-4 text-xs leading-relaxed text-[#F7C5D3] sm:text-sm">
                    <span className="mr-2 font-bold text-[#FDE6C4]">关系避坑提示：</span>
                    {darkReport.warningTip}
                  </div>

                  <div className="mt-6 flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        setDarkReport(null);
                        setDarkAnswers({});
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.05] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8]"
                    >
                      <ArrowClockwise size={15} weight="bold" />
                      <span>重测暗黑依恋化学</span>
                    </button>
                  </div>
                </section>
              </div>
            ) : (
              <ProPlusQuizPanel
                title="暗黑依恋化学测评（24 题）"
                subtitle="测算你在亲密关系中的情绪博弈欲、危险占有欲、戏剧张力吸引与高冷抽离防备四大张力维度。"
                questions={darkQuizItems}
                answers={darkAnswers}
                isProPlus={isProPlus}
                onAnswer={(id, val) => setDarkAnswers((prev) => ({ ...prev, [id]: val }))}
                onSubmit={handleGenerateDark}
                submitLabel="生成暗黑依恋化学报告"
                lockedSubmitLabel="解锁 PRO+ 揭晓暗黑化学报告"
              />
            )}
          </>
        )}

        {/* ==================== TAB 5: 45-CARD SPICY DECK ==================== */}
        {activeTab === 'deck' && (
          <div className="mx-auto max-w-2xl">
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

      {posterMeta && (
        <SuitePosterModal
          open={posterKind !== null}
          title={posterMeta.title}
          filenamePrefix={posterMeta.prefix}
          renderPoster={renderPoster}
          onClose={() => setPosterKind(null)}
        />
      )}
    </>
  );
}
