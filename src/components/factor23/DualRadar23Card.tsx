import { useState } from 'react';
import {
  Check,
  DownloadSimple,
  Lightning,
  Link as LinkIcon,
  Sparkle,
  UsersThree,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import type { Factor23Report } from '../../data/factor23Module';
import { triggerPngDownload } from '../../utils/exportCard';
import {
  computeFactor23P2PMatch,
  decodeP2PToken,
  type P2PFactor23Payload,
} from '../../utils/p2pShare';
import { generateDualFactor23Poster } from '../../utils/viralPosters';

interface DualRadar23CardProps {
  myReport: Factor23Report;
  incomingPartner: P2PFactor23Payload | null;
  isUnlocked: boolean;
  onRequestUnlock: () => void;
  onSetPartner: (partner: P2PFactor23Payload) => void;
}

const VIEW_W = 500;
const VIEW_H = 470;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const RADIUS = 152;
const LABEL_RADIUS = 188;

function ptAt(idx: number, total: number, r: number) {
  const rad = ((-90 - (idx * 360) / total) * Math.PI) / 180;
  return { x: CX + r * Math.cos(rad), y: CY + r * Math.sin(rad) };
}

export function DualRadar23Card({
  myReport,
  incomingPartner,
  isUnlocked,
  onRequestUnlock,
  onSetPartner,
}: DualRadar23CardProps) {
  const [pasteInput, setPasteInput] = useState('');
  const [pasteError, setPasteError] = useState('');
  const [myName, setMyName] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handlePastePartner = () => {
    if (!isUnlocked) {
      onRequestUnlock();
      return;
    }
    const decoded = decodeP2PToken(pasteInput);
    if (!decoded || decoded.kind !== 'factor23') {
      setPasteError('未识别到有效的 23 维 P2P 挑战链接或密令（F23.开头），请核对后再试。');
      return;
    }
    setPasteError('');
    onSetPartner(decoded);
    setPasteInput('');
  };

  // Built-in P2P Demo Partner (complementary profile) so users can preview the viral dual-overlay immediately
  const handleTryDemoPartner = () => {
    if (!isUnlocked) {
      onRequestUnlock();
      return;
    }
    // Generate an evocative complementary profile against the user's scores
    const demoScores = myReport.factors.map((f, idx) => {
      const compMap: Record<number, number> = {
        1: 2,
        2: 1,
        6: 7,
        7: 6,
        8: 9,
        9: 8,
        10: 11,
        11: 10,
        19: 20,
        20: 19,
      };
      if (compMap[idx] !== undefined) {
        return Math.min(25, Math.max(4, myReport.factors[compMap[idx]].score));
      }
      return Math.min(25, Math.max(2, f.score + (idx % 2 === 0 ? 2 : -2)));
    });
    onSetPartner({
      kind: 'factor23',
      nickname: '互补示例',
      scores: demoScores,
    });
  };

  if (!incomingPartner || !isUnlocked) {
    return (
      <section className="velvet-card mt-7 rounded-3xl p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4456E]/22 px-3 py-1 text-xs font-semibold text-[#F7C5D3]">
              <UsersThree size={14} weight="duotone" />
              <span>P2P 双人星芒叠加对比 {!isUnlocked ? '· Pro' : ''}</span>
            </span>
            <h2 className="font-editorial mt-2.5 text-lg font-semibold text-[#FDF6F8] sm:text-xl">
              {incomingPartner && !isUnlocked
                ? `已收到 @${incomingPartner.nickname} 的 23 维星芒，解锁 Pro 立即查看双人契合度`
                : '粘贴好友的 23 维挑战链接，立刻解锁双人叠加雷达'}
            </h2>
            <p className="mt-1 text-xs text-[#BDA0AA]">
              无需注册或后端服务器，直接把好友发来的链接或 F23. 密令贴进来即可现场计算同频与权力互补度。
            </p>
          </div>
          <button
            type="button"
            onClick={handleTryDemoPartner}
            className="rounded-full border border-[#FDE6C4]/35 bg-[#FDE6C4]/10 px-4 py-2 text-xs font-semibold text-[#FDE6C4] transition hover:bg-[#FDE6C4]/20"
          >
            {isUnlocked ? '先看双人叠加演示' : '解锁双人叠加对比（Pro）'}
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={pasteInput}
            onChange={(e) => {
              setPasteInput(e.target.value);
              setPasteError('');
            }}
            placeholder="粘贴好友分享的 #p2p=F23... 链接或 F23. 密令"
            className="flex-1 rounded-xl border border-[#F5D6DF]/18 bg-black/35 px-4 py-2.5 text-xs text-[#FDF6F8] placeholder-[#8F737E] focus:border-[#E56389] focus:outline-none sm:text-sm"
          />
          <button
            type="button"
            onClick={handlePastePartner}
            className="velvet-glow-btn inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-5 py-2.5 text-xs font-semibold text-white sm:text-sm"
          >
            <LinkIcon size={15} weight="bold" />
            <span>立即叠加对比</span>
          </button>
        </div>
        {pasteError && <p className="mt-2 text-xs text-[#F59BB4]">{pasteError}</p>}
      </section>
    );
  }

  const match = computeFactor23P2PMatch(myReport, incomingPartner);
  const total = myReport.factors.length;

  const myPoly = myReport.factors
    .map((f, i) => {
      const p = ptAt(i, total, (Math.max(f.score, 1.2) / 25) * RADIUS);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const partnerPoly = match.partnerScores
    .map((sc, i) => {
      const p = ptAt(i, total, (Math.max(sc, 1.2) / 25) * RADIUS);
      return `${p.x},${p.y}`;
    })
    .join(' ');

  const handleDownloadDual = async () => {
    setExporting(true);
    try {
      const url = await generateDualFactor23Poster({
        myReport,
        myName: myName || '我',
        match,
        theme: 'velvet',
      });
      triggerPngDownload(url, `23维双人叠加星芒-${match.partnerName}.png`);
      setExported(true);
      window.setTimeout(() => setExported(false), 2200);
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="relative mt-7 overflow-hidden rounded-3xl border border-[#FDE6C4]/35 bg-gradient-to-br from-[#341122] via-[#1B0D16] to-[#120A10] p-5 shadow-[0_24px_65px_rgba(143,34,70,0.3)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FDE6C4] px-3 py-1 text-xs font-bold text-[#1B110C]">
            <Lightning size={14} weight="fill" />
            <span>P2P 双人同频对比已解锁</span>
          </span>
          <h2 className="font-editorial mt-2.5 text-2xl font-semibold text-[#FDF6F8] sm:text-3xl">
            {myName.trim() || '我'} × {match.partnerName} · 契合度{' '}
            <span className="text-[#FDE6C4]">{match.compatibility}%</span>
          </h2>
          <p className="mt-1 text-xs font-medium text-[#F289A7] sm:text-sm">
            {match.title} — {match.summary}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            maxLength={10}
            value={myName}
            onChange={(e) => setMyName(e.target.value)}
            placeholder="填入你的昵称"
            className="w-32 rounded-full border border-[#F5D6DF]/20 bg-black/35 px-3.5 py-2 text-xs text-white placeholder-[#9A7D88] focus:border-[#FDE6C4] focus:outline-none"
          />
          <button
            type="button"
            disabled={exporting}
            onClick={handleDownloadDual}
            className="velvet-glow-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"
          >
            {exported ? <Check size={15} weight="bold" /> : <DownloadSimple size={15} weight="bold" />}
            <span>{exported ? '已保存对比海报' : '保存双人叠加海报'}</span>
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
        {/* Dual Overlay SVG Radar */}
        <div className="flex flex-col items-center lg:col-span-7">
          <div className="mb-2 flex items-center gap-5 text-xs">
            <span className="inline-flex items-center gap-1.5 text-[#FDF6F8]">
              <span className="h-3 w-3 rounded-xs bg-[#E56389]" />
              {myName.trim() || '我'}（绯红星芒）
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#FDE6C4]">
              <span className="h-3 w-3 rounded-xs bg-[#FDE6C4]" />
              {match.partnerName}（暗金星芒）
            </span>
          </div>

          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className="w-full max-w-[460px] select-none"
            role="img"
            aria-label="双人23维叠加星芒雷达图"
          >
            {[5, 10, 15, 20, 25].map((ring) => {
              const r = (ring / 25) * RADIUS;
              const pts = myReport.factors
                .map((_, i) => {
                  const p = ptAt(i, total, r);
                  return `${p.x},${p.y}`;
                })
                .join(' ');
              return (
                <polygon
                  key={ring}
                  points={pts}
                  fill="none"
                  stroke="rgba(245,214,223,0.14)"
                  strokeWidth={ring === 25 ? 1.1 : 0.7}
                />
              );
            })}

            <motion.polygon
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              points={partnerPoly}
              fill="rgba(253, 230, 196, 0.22)"
              stroke="#FDE6C4"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />
            <motion.polygon
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              points={myPoly}
              fill="rgba(212, 69, 110, 0.42)"
              stroke="#F585AD"
              strokeWidth={1.8}
              strokeLinejoin="round"
            />

            {myReport.factors.map((f, i) => {
              const lp = ptAt(i, total, LABEL_RADIUS);
              return (
                <text
                  key={f.code}
                  x={lp.x}
                  y={lp.y + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#EAD3DA"
                >
                  {f.name}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Sparks & Shared Peaks */}
        <div className="space-y-4 lg:col-span-5">
          {match.complementarySparks.length > 0 && (
            <div className="rounded-2xl border border-[#FDE6C4]/25 bg-black/25 p-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#FDE6C4]">
                <Lightning size={15} weight="fill" />
                <span>权力互补张力火花</span>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {match.complementarySparks.map((sp, i) => (
                  <div key={i}>
                    <div className="text-xs font-semibold text-[#FDF6F8]">{sp.label}</div>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-[#D8BFC7]">
                      {sp.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#F5D6DF]/14 bg-white/[0.03] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F289A7]">
              <Sparkle size={15} weight="duotone" />
              <span>双方共同高分因子</span>
            </div>
            {match.sharedPeaks.length === 0 ? (
              <p className="mt-2 text-xs text-[#BDA0AA]">
                你们各自拥有鲜明的差异化高分项，属于极具探索感的反差组合。
              </p>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-2">
                {match.sharedPeaks.map((sp) => (
                  <div
                    key={sp.code}
                    className="rounded-xl border border-[#F5D6DF]/12 bg-black/25 px-3 py-2"
                  >
                    <div className="text-xs font-semibold text-[#FDF6F8]">
                      {sp.code} · {sp.name}
                    </div>
                    <div className="tabular-nums mt-0.5 text-[11px] text-[#F7C5D3]">
                      我 {sp.scoreA} · TA {sp.scoreB}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
