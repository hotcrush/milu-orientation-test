import { useCallback, useEffect, useState } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  DeviceMobile,
  Heart,
  ImageSquare,
  Key,
  LockKey,
  Sparkle,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import {
  computeCoupleMatch,
  COUPLE_CATEGORY_LABEL,
  COUPLE_ITEMS,
  decodeCouplePasscode,
  encodeCouplePasscode,
  type CoupleCategory,
  type CoupleChoice,
  type CoupleMatchReport,
} from '../../data/coupleModule';
import { generateCouplePosterDataUrl } from '../../utils/suitePoster';
import { SuitePosterModal } from '../SuitePosterModal';

interface CoupleModuleViewProps {
  initialReport?: CoupleMatchReport | null;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
  onCompleteReport: (report: CoupleMatchReport) => void;
  onBackToHub: () => void;
}

type CoupleStage = 'setup' | 'pickA' | 'shareOrRelay' | 'pickB' | 'report';

const CATEGORIES: CoupleCategory[] = [
  'atmosphere',
  'tease',
  'power',
  'roleplay',
  'aftercare',
];

export function CoupleModuleView({
  initialReport,
  isUnlocked,
  onRequestUnlock,
  onCompleteReport,
  onBackToHub,
}: CoupleModuleViewProps) {
  const [stage, setStage] = useState<CoupleStage>(initialReport ? 'report' : 'setup');
  const [nameA, setNameA] = useState('');
  const [nameB, setNameB] = useState('');
  const [answersA, setAnswersA] = useState<Record<string, CoupleChoice>>({});
  const [answersB, setAnswersB] = useState<Record<string, CoupleChoice>>({});
  const [activeCat, setActiveCat] = useState<CoupleCategory>('atmosphere');
  const [partnerCode, setPartnerCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [report, setReport] = useState<CoupleMatchReport | null>(initialReport ?? null);
  const [posterOpen, setPosterOpen] = useState(false);

  useEffect(() => {
    if (initialReport) {
      setReport(initialReport);
      setStage('report');
    }
  }, [initialReport]);

  const myPasscode = encodeCouplePasscode(answersA, nameA || '我');

  const countAnswered = (map: Record<string, CoupleChoice>) => Object.keys(map).length;

  const handleCopyPasscode = async () => {
    try {
      await navigator.clipboard.writeText(myPasscode);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // Ignore
    }
  };

  const handleDecodeAndMatch = () => {
    const decoded = decodeCouplePasscode(partnerCode);
    if (!decoded) {
      setCodeError('未识别到有效的匹配口令（格式应为 MILU-开头的一串字符），请核对后再试。');
      return;
    }
    setCodeError('');
    const result = computeCoupleMatch({
      nameA: nameA.trim() || '我',
      answersA,
      nameB: decoded.nickname,
      answersB: decoded.answers,
    });
    setReport(result);
    onCompleteReport(result);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFinishRelayB = () => {
    const result = computeCoupleMatch({
      nameA: nameA.trim() || '甲方',
      answersA,
      nameB: nameB.trim() || 'TA',
      answersB,
    });
    setReport(result);
    onCompleteReport(result);
    setStage('report');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderPoster = useCallback(
    (theme: 'velvet' | 'champagne' | 'obsidian') => {
      if (!report) return Promise.resolve('');
      return generateCouplePosterDataUrl(report, theme);
    },
    [report]
  );

  const renderChecklist = (
    who: 'A' | 'B',
    currentMap: Record<string, CoupleChoice>,
    setMap: React.Dispatch<React.SetStateAction<Record<string, CoupleChoice>>>,
    onDone: () => void,
    doneLabel: string
  ) => {
    const total = COUPLE_ITEMS.length;
    const done = countAnswered(currentMap);
    const itemsInCat = COUPLE_ITEMS.filter((i) => i.category === activeCat);
    const catIndex = CATEGORIES.indexOf(activeCat);

    const fillRemainingAsNo = () => {
      const next = { ...currentMap };
      COUPLE_ITEMS.forEach((item) => {
        if (!next[item.id]) next[item.id] = 'no';
      });
      setMap(next);
    };

    return (
      <main className="mx-auto max-w-4xl px-4 py-7 pb-28 sm:px-6 sm:py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="rounded-full bg-[#D4456E]/22 px-3 py-1 text-xs font-semibold text-[#F7C5D3]">
              {who === 'A'
                ? `${nameA.trim() || '第一方'} 正在私密勾选`
                : `${nameB.trim() || '第二方'} 正在接力勾选（对方答案已隐藏）`}
            </span>
          </div>
          <span className="tabular-nums text-xs font-semibold text-[#FDF6F8] sm:text-sm">
            已勾选 {done} / {total} 项
          </span>
        </div>

        {/* Category Tabs */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const active = cat === activeCat;
            const catItems = COUPLE_ITEMS.filter((i) => i.category === cat);
            const catDone = catItems.filter((i) => currentMap[i.id]).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-medium transition ${
                  active
                    ? 'border-[#E56389] bg-[#D4456E] text-white'
                    : 'border-[#F5D6DF]/14 bg-white/[0.04] text-[#C9AEB8] hover:border-[#D4456E]/45'
                }`}
              >
                {COUPLE_CATEGORY_LABEL[cat]} ({catDone}/{catItems.length})
              </button>
            );
          })}
        </div>

        {/* Items List */}
        <div className="space-y-3">
          {itemsInCat.map((item) => {
            const choice = currentMap[item.id];
            return (
              <div
                key={item.id}
                className="velvet-card rounded-2xl p-4 sm:p-5"
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-[#FDF6F8] sm:text-base">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#B89BA5]">
                      {item.detail}
                    </p>
                  </div>

                  <div className="grid shrink-0 grid-cols-3 gap-2 sm:w-[248px]">
                    {(
                      [
                        { key: 'yes', label: '渴望' },
                        { key: 'maybe', label: '可试' },
                        { key: 'no', label: '不考虑' },
                      ] as { key: CoupleChoice; label: string }[]
                    ).map((opt) => {
                      const active = choice === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() =>
                            setMap((prev) => ({ ...prev, [item.id]: opt.key }))
                          }
                          className={`rounded-xl border py-2.5 text-xs font-semibold transition active:scale-[0.97] ${
                            active
                              ? opt.key === 'yes'
                                ? 'border-[#E56389] bg-[#D4456E] text-white shadow-[0_4px_16px_rgba(212,69,110,0.45)]'
                                : opt.key === 'maybe'
                                  ? 'border-[#F29AB4]/60 bg-[#D4456E]/25 text-[#FCE0E8]'
                                  : 'border-[#F5D6DF]/25 bg-white/12 text-[#D6B8C2]'
                              : 'border-[#F5D6DF]/12 bg-white/[0.03] text-[#A98D97] hover:border-[#D4456E]/40'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Switch / Submit Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {catIndex < CATEGORIES.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                setActiveCat(CATEGORIES[catIndex + 1]);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/20 bg-white/[0.06] px-5 py-2.5 text-xs font-semibold text-[#FDF6F8] sm:text-sm"
            >
              <span>下一组：{COUPLE_CATEGORY_LABEL[CATEGORIES[catIndex + 1]]}</span>
              <ArrowRight size={15} weight="bold" />
            </button>
          ) : (
            <button
              type="button"
              onClick={fillRemainingAsNo}
              className="text-xs text-[#C4A6B1] underline-offset-4 hover:underline"
            >
              未勾选的其余项一键标为“不考虑”
            </button>
          )}

          <button
            type="button"
            disabled={done < 6}
            onClick={() => {
              if (done < total) {
                const filled = { ...currentMap };
                COUPLE_ITEMS.forEach((item) => {
                  if (!filled[item.id]) filled[item.id] = 'no';
                });
                setMap(filled);
              }
              onDone();
            }}
            className="velvet-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition active:scale-[0.98] disabled:opacity-45"
          >
            <span>{done < total ? `${doneLabel}（余项默认跳过）` : doneLabel}</span>
            <ArrowRight size={16} weight="bold" />
          </button>
        </div>
      </main>
    );
  };

  if (stage === 'setup') {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <button
          type="button"
          onClick={onBackToHub}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#C4A6B1] hover:text-[#FDF6F8]"
        >
          <ArrowLeft size={15} weight="bold" />
          <span>返回首页</span>
        </button>

        <div className="velvet-card rounded-3xl p-6 sm:p-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
            <Heart size={14} weight="fill" />
            <span>双人愿望清单 · Yes / Maybe / No</span>
          </span>

          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#FDF6F8] sm:text-4xl">
            双人愿望清单匹配
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            双方各自匿名对 30 项亲密愿望勾选“渴望 / 可试 / 不考虑”。匹配后系统
            <strong className="font-semibold text-[#FDF6F8]">仅展示双方都心动的交集清单</strong>
            ，任何单方拒绝的项目都会彻底隐藏保密。支持
            <strong className="font-semibold text-[#FDF6F8]">同机现场接力</strong>与
            <strong className="font-semibold text-[#FDF6F8]">异地口令互换</strong>。
          </p>

          <div className="mt-6">
            <label
              htmlFor="couple-name-a"
              className="block text-xs font-semibold text-[#D6B8C2]"
            >
              你的昵称（将显示在匹配报告与海报上）
            </label>
            <input
              id="couple-name-a"
              type="text"
              maxLength={10}
              value={nameA}
              onChange={(e) => setNameA(e.target.value)}
              placeholder="例如：林夕 / Rose（可留空）"
              className="mt-2 w-full max-w-sm rounded-xl border border-[#F5D6DF]/18 bg-white/[0.04] px-4 py-3 text-sm text-[#FDF6F8] placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none"
            />
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                if (!isUnlocked) {
                  onRequestUnlock();
                  return;
                }
                setActiveCat('atmosphere');
                setStage('pickA');
              }}
              className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white sm:flex-none"
            >
              <span>
                {isUnlocked ? '开始勾选我的 30 项愿望' : '解锁并开始双人匹配（¥9.9 / Pro）'}
              </span>
              <ArrowRight size={17} weight="bold" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (stage === 'pickA') {
    return renderChecklist(
      'A',
      answersA,
      setAnswersA,
      () => {
        setStage('shareOrRelay');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
      '生成匹配口令 / 交给 TA'
    );
  }

  if (stage === 'shareOrRelay') {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="velvet-card rounded-3xl p-6 sm:p-9">
          <div className="flex items-center gap-2 text-[#F289A7]">
            <LockKey size={20} weight="duotone" />
            <span className="text-xs font-semibold tracking-wider uppercase">
              你的选择已加密锁存
            </span>
          </div>
          <h1 className="font-editorial mt-2 text-2xl font-semibold text-[#FDF6F8] sm:text-3xl">
            选择一种方式，邀请 TA 揭晓交集
          </h1>

          {/* Option 1: Same-device Relay (Super fun for couples together!) */}
          <div className="mt-6 rounded-2xl border border-[#E56389]/40 bg-gradient-to-br from-[#3A1023]/70 to-[#180C14] p-5">
            <div className="flex items-center gap-2 text-[#F7C5D3]">
              <DeviceMobile size={20} weight="duotone" />
              <h2 className="text-base font-semibold text-[#FDF6F8]">
                方式一：就在身边 · 把手机交给 TA 接力勾选（推荐）
              </h2>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#D8BFC7] sm:text-sm">
              点击下方按钮后，你的答案将完全隐藏，TA 直接在这台手机上完成勾选即可现场揭晓共同愿望！
            </p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <input
                type="text"
                maxLength={10}
                value={nameB}
                onChange={(e) => setNameB(e.target.value)}
                placeholder="输入 TA 的代号（可选）"
                className="flex-1 rounded-xl border border-[#F5D6DF]/20 bg-black/30 px-3.5 py-2.5 text-sm text-white placeholder-[#9A7D88] focus:border-[#E56389] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  setAnswersB({});
                  setActiveCat('atmosphere');
                  setStage('pickB');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="velvet-glow-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-6 py-2.5 text-sm font-semibold text-white"
              >
                <span>隐藏我的答案，交给 TA</span>
                <ArrowRight size={15} weight="bold" />
              </button>
            </div>
          </div>

          {/* Option 2: Remote Passcode Exchange */}
          <div className="mt-5 rounded-2xl border border-[#F5D6DF]/12 bg-white/[0.03] p-5">
            <div className="flex items-center gap-2 text-[#F289A7]">
              <Key size={19} weight="duotone" />
              <h2 className="text-base font-semibold text-[#FDF6F8]">
                方式二：异地互换 · 复制专属匹配口令
              </h2>
            </div>

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <div className="flex-1 truncate rounded-xl border border-[#F5D6DF]/14 bg-black/35 px-3.5 py-2.5 font-mono text-xs text-[#F7C5D3]">
                {myPasscode}
              </div>
              <button
                type="button"
                onClick={handleCopyPasscode}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E56389]/45 bg-[#D4456E]/20 px-4 py-2.5 text-xs font-semibold text-[#FDF6F8] hover:bg-[#D4456E]/35"
              >
                {copiedCode ? <Check size={15} weight="bold" /> : <Copy size={15} weight="bold" />}
                <span>{copiedCode ? '已复制我的密令' : '复制发给 TA'}</span>
              </button>
            </div>

            <div className="mt-4 border-t border-[#F5D6DF]/10 pt-4">
              <label className="block text-xs font-medium text-[#D6B8C2]">
                已收到 TA 发来的匹配口令？粘贴到下方立即匹配：
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  value={partnerCode}
                  onChange={(e) => {
                    setPartnerCode(e.target.value);
                    setCodeError('');
                  }}
                  placeholder="粘贴 MILU-... 开头的密令"
                  className="flex-1 rounded-xl border border-[#F5D6DF]/18 bg-black/30 px-3.5 py-2.5 text-xs text-white placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none sm:text-sm"
                />
                <button
                  type="button"
                  onClick={handleDecodeAndMatch}
                  className="rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#160F14] transition hover:bg-[#F7C5D3] sm:text-sm"
                >
                  立即匹配揭晓
                </button>
              </div>
              {codeError && <p className="mt-2 text-xs text-[#F59BB4]">{codeError}</p>}
            </div>
          </div>

          <div className="mt-5 flex justify-between text-xs text-[#B89BA5]">
            <button
              type="button"
              onClick={() => setStage('pickA')}
              className="hover:text-white"
            >
              ← 返回修改我的勾选
            </button>
            <button type="button" onClick={onBackToHub} className="hover:text-white">
              返回首页
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (stage === 'pickB') {
    return renderChecklist(
      'B',
      answersB,
      setAnswersB,
      handleFinishRelayB,
      '揭晓双人契合报告'
    );
  }

  if (!report) return null;

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-7 pb-32 sm:px-6 sm:py-12 md:pb-24">
        <section className="relative overflow-hidden rounded-3xl border border-[#E56389]/35 bg-gradient-to-br from-[#3D1125] via-[#1C0C15] to-[#11090E] p-6 text-center text-white shadow-[0_24px_65px_rgba(143,34,70,0.34)] sm:p-10">
          <p className="font-editorial text-sm font-medium text-[#F7C5D3] sm:text-base">
            {report.nameA} × {report.nameB}
          </p>
          <div className="tabular-nums mt-2 text-6xl font-bold tracking-tight text-[#FDF6F8] sm:text-7xl">
            {report.compatibilityScore}%
          </div>
          <h1 className="font-editorial mt-2 text-2xl font-semibold text-[#F289A7] sm:text-3xl">
            {report.tierTitle}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#E9D1D9]">
            {report.tierSummary}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="velvet-glow-btn inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white"
            >
              <ImageSquare size={17} weight="bold" />
              <span>一键生成双人契合海报</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAnswersA({});
                setAnswersB({});
                setReport(null);
                setStage('setup');
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white"
            >
              <ArrowClockwise size={16} weight="bold" />
              <span>重新匹配</span>
            </button>
          </div>
        </section>

        {/* Category Bars */}
        <section className="velvet-card mt-6 rounded-2xl p-5 sm:p-6">
          <h2 className="font-editorial text-base font-semibold text-[#FDF6F8] sm:text-lg">
            五大场景默契分布
          </h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {report.categoryMatches.map((cm) => (
              <div
                key={cm.category}
                className="rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] p-3.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#FDF6F8]">{cm.label}</span>
                  <span className="tabular-nums font-bold text-[#F289A7]">
                    {cm.count}/{cm.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.round((cm.count / cm.total) * 100)}%` }}
                    transition={{ duration: 0.55 }}
                    className="h-full rounded-full bg-[#E56389]"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Mutual YES */}
        <section className="velvet-card mt-6 rounded-2xl p-5 sm:p-7">
          <div className="flex items-center gap-2 text-[#F289A7]">
            <Heart size={20} weight="fill" />
            <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
              双向奔赴愿望（双方都选「渴望」· 共 {report.mutualYes.length} 项）
            </h2>
          </div>

          {report.mutualYes.length === 0 ? (
            <p className="mt-4 text-sm text-[#B89BA5]">
              本次暂无同时选择“渴望”的项目，不妨先从下方「心动可探索」清单温柔开启！
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {report.mutualYes.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#E56389]/35 bg-[#D4456E]/12 p-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-[#FDF6F8]">{item.title}</h3>
                    <span className="rounded-full bg-[#D4456E] px-2 py-0.5 text-[10px] font-semibold text-white">
                      双向渴望
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#DFC6CE]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Mutual Explore */}
        <section className="velvet-card mt-6 rounded-2xl p-5 sm:p-7">
          <div className="flex items-center gap-2 text-[#F7C5D3]">
            <Sparkle size={20} weight="duotone" />
            <h2 className="font-editorial text-lg font-semibold text-[#FDF6F8]">
              心动可解锁探索（双方至少「可试」· 共 {report.mutualExplore.length} 项）
            </h2>
          </div>

          {report.mutualExplore.length === 0 ? (
            <p className="mt-4 text-sm text-[#B89BA5]">暂无额外待探索项。</p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
              {report.mutualExplore.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-[#F5D6DF]/12 bg-white/[0.03] p-4"
                >
                  <h3 className="text-sm font-semibold text-[#FDF6F8]">{item.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#BCA0AA]">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-5 flex items-center gap-1.5 text-xs text-[#9E828C]">
            <LockKey size={14} weight="duotone" className="text-[#E56389]" />
            <span>
              隐私保护已生效：任意一方选“不考虑”的 {report.hiddenNoCount} 个项目已彻底隐藏，绝不暴露单方落空。
            </span>
          </p>
        </section>
      </main>

      <div className="safe-pb fixed inset-x-0 bottom-0 z-30 border-t border-[#F5D6DF]/14 bg-[#0D090C]/90 px-4 pt-3 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <button
            type="button"
            onClick={() => setPosterOpen(true)}
            className="velvet-glow-btn flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white"
          >
            <ImageSquare size={18} weight="bold" />
            <span>一键生成双人契合海报</span>
          </button>
        </div>
      </div>

      <SuitePosterModal
        open={posterOpen}
        title={`${report.nameA} × ${report.nameB} 双人契合海报`}
        filenamePrefix={`双人契合海报-${report.nameA}-${report.nameB}`}
        showNicknameInput={false}
        renderPoster={renderPoster}
        onClose={() => setPosterOpen(false)}
      />
    </>
  );
}
