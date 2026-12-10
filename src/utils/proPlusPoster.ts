import type { PurityReport } from '../data/proPlusModule';
import type { PosterThemeId } from './exportCard';
import { renderQrToCanvas } from './p2pShare';

interface Palette {
  bg: string;
  cardBg: string;
  innerBg: string;
  border: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  glow: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
}

const PALETTES: Record<PosterThemeId, Palette> = {
  velvet: {
    bg: '#0D090C',
    cardBg: '#181016',
    innerBg: 'rgba(255,255,255,0.045)',
    border: 'rgba(245, 214, 223, 0.16)',
    accent: '#E56389',
    accentSoft: '#F7C5D3',
    accentDeep: '#8F2246',
    glow: 'rgba(212, 69, 110, 0.34)',
    textPrimary: '#FDF6F8',
    textSecondary: '#DFC6CE',
    textMuted: '#9E828C',
  },
  champagne: {
    bg: '#100B08',
    cardBg: '#1B130F',
    innerBg: 'rgba(255,240,225,0.045)',
    border: 'rgba(244, 220, 196, 0.18)',
    accent: '#D99B6C',
    accentSoft: '#F7DEC8',
    accentDeep: '#8C4E2B',
    glow: 'rgba(217, 155, 108, 0.30)',
    textPrimary: '#FDF8F3',
    textSecondary: '#E3CFC0',
    textMuted: '#A68F7E',
  },
  obsidian: {
    bg: '#0A0912',
    cardBg: '#141221',
    innerBg: 'rgba(235,220,255,0.045)',
    border: 'rgba(229, 214, 245, 0.16)',
    accent: '#C96CA0',
    accentSoft: '#F1CBE2',
    accentDeep: '#6B2A59',
    glow: 'rgba(181, 91, 145, 0.32)',
    textPrimary: '#F9F6FD',
    textSecondary: '#D8CCE3',
    textMuted: '#978AA6',
  },
};

const FONT_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const FONT_SERIF = '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function getSiteUrl(): string {
  if (typeof window === 'undefined') return 'https://milu.app/';
  return `${window.location.origin}${window.location.pathname}`;
}

/**
 * X (Twitter) 16:9 Bilingual Dark Intelligence Card (1600 × 900) for Spicy Purity 60
 */
export async function generatePurityXPosterDataUrl(
  report: PurityReport,
  theme: PosterThemeId,
  nickname?: string
): Promise<string> {
  const width = 1600;
  const height = 900;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const p = PALETTES[theme];

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(1200, 220, 40, 1200, 220, 760);
  glow.addColorStop(0, p.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  const nick = nickname?.trim() ? `@${nickname.trim().slice(0, 14)}` : '18+ UNFILTERED EDITION';

  // Top Header
  drawRoundedRect(ctx, 72, 60, 140, 40, 20);
  ctx.fillStyle = '#FDE6C4';
  ctx.fill();
  ctx.fillStyle = '#1B110C';
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.fillText('PRO+ · 18+', 96, 86);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 21px ${FONT_SANS}`;
  ctx.fillText(`MILU SPICY PURITY 60  ·  ${nick}`, 232, 87);

  // Left Half: Big Purity Score Circle + Archetype
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 148px ${FONT_SANS}`;
  ctx.fillText(`${report.purityScore}`, 72, 276);

  ctx.fillStyle = p.textMuted;
  ctx.font = `600 32px ${FONT_SANS}`;
  const numW = ctx.measureText(`${report.purityScore}`).width;
  ctx.fillText('/ 100', 72 + numW + 16, 268);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 44px ${FONT_SERIF}`;
  ctx.fillText(report.tierTitle, 72, 358);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(report.tierEnglish.toUpperCase(), 72, 400);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 23px ${FONT_SANS}`;
  ctx.fillText(
    `已解锁 ${report.checkedCount} / ${report.totalCount} 项成人体验  ·  大胆指数 ${report.boldnessScore}%`,
    72,
    458
  );

  // Summary wrapped to 2 lines
  const sum = report.summary;
  ctx.fillStyle = p.textMuted;
  ctx.font = `400 22px ${FONT_SANS}`;
  ctx.fillText(sum.slice(0, 31), 72, 514);
  if (sum.length > 31) ctx.fillText(sum.slice(31, 62), 72, 550);

  // Bottom-Left QR Strip
  drawRoundedRect(ctx, 72, 694, 670, 140, 24);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  await renderQrToCanvas(ctx, getSiteUrl(), 94, 712, 104, '#100B0E', '#FDF6F8');
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 24px ${FONT_SERIF}`;
  ctx.fillText('测测你的 60 题成人纯洁度分数', 224, 752);
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 19px ${FONT_SANS}`;
  ctx.fillText('Scan QR to take the 18+ Spicy Purity Test', 224, 790);
  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 17px ${FONT_SANS}`;
  ctx.fillText('纯本地隐私计算 · 100% Client-Side Private', 224, 820);

  // Right Half: 6-Category Spicy Breakdown Card
  drawRoundedRect(ctx, 800, 60, 728, 774, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 28px ${FONT_SERIF}`;
  ctx.fillText('六大成人体验维度分布', 852, 128);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 18px ${FONT_SANS}`;
  ctx.fillText('SPICY EXPERIENCE BREAKDOWN', 852, 160);

  report.categoryStats.forEach((st, idx) => {
    const y = 232 + idx * 96;
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 23px ${FONT_SANS}`;
    ctx.fillText(st.label, 852, y);

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `700 23px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${st.checked}/${st.total}  (${st.percent}%)`, 1476, y);
    ctx.textAlign = 'left';

    const bw = 624;
    drawRoundedRect(ctx, 852, y + 18, bw, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();

    const grad = ctx.createLinearGradient(852, 0, 852 + bw, 0);
    grad.addColorStop(0, p.accentDeep);
    grad.addColorStop(1, p.accent);
    drawRoundedRect(ctx, 852, y + 18, Math.max(18, (bw * st.percent) / 100), 16, 8);
    ctx.fillStyle = grad;
    ctx.fill();
  });

  return canvas.toDataURL('image/png');
}
