import type { PurityReport } from '../data/proPlusModule';
import type {
  DarkChemReport,
  DualControlReport,
  KinkReport,
} from '../data/proPlusExtraModules';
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

function drawWrappedLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
): number {
  let line = '';
  let lineIdx = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0) {
      if (lineIdx === maxLines - 1) {
        ctx.fillText(`${line.slice(0, -1)}…`, x, y + lineIdx * lineHeight);
        return y + (lineIdx + 1) * lineHeight;
      }
      ctx.fillText(line, x, y + lineIdx * lineHeight);
      line = ch;
      lineIdx++;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineIdx * lineHeight);
    return y + (lineIdx + 1) * lineHeight;
  }
  return y;
}

async function drawProPlusHeaderAndQr(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  badgeSubtitle: string,
  qrTitle: string,
  qrSubtitleEn: string,
  nickname?: string
) {
  const nick = nickname?.trim() ? `@${nickname.trim().slice(0, 14)}` : '18+ UNFILTERED EDITION';

  drawRoundedRect(ctx, 72, 60, 140, 40, 20);
  ctx.fillStyle = '#FDE6C4';
  ctx.fill();
  ctx.fillStyle = '#1B110C';
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.fillText('PRO+ · 18+', 96, 86);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 20px ${FONT_SANS}`;
  ctx.fillText(`${badgeSubtitle}  ·  ${nick}`, 232, 87);

  // Bottom-Left QR Strip
  drawRoundedRect(ctx, 72, 694, 670, 140, 24);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  await renderQrToCanvas(ctx, getSiteUrl(), 94, 712, 104, '#100B0E', '#FDF6F8');
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 23px ${FONT_SERIF}`;
  ctx.fillText(qrTitle, 224, 752);
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 18px ${FONT_SANS}`;
  ctx.fillText(qrSubtitleEn, 224, 790);
  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 17px ${FONT_SANS}`;
  ctx.fillText('纯本地隐私计算 · 100% Client-Side Private', 224, 820);
}

/**
 * X (Twitter) 16:9 Bilingual Card (1600 × 900) for Kink Spectrum 12
 */
export async function generateKink12XPosterDataUrl(
  report: KinkReport,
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

  const glow = ctx.createRadialGradient(1160, 440, 40, 1160, 440, 620);
  glow.addColorStop(0, p.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  await drawProPlusHeaderAndQr(
    ctx,
    p,
    'KINK SPECTRUM 12',
    '测测你的 12 维情趣感官开关',
    'Scan QR to map your 12-Axis Kink Spectrum',
    nickname
  );

  // Left: Main Headline & Top 3 Switches
  ctx.fillStyle = p.textMuted;
  ctx.font = `600 19px ${FONT_SANS}`;
  ctx.fillText('TOP SENSORY TRIGGERS · 核心感官开关', 72, 166);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 48px ${FONT_SERIF}`;
  ctx.fillText(`${report.top3[0].label}`, 72, 232);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(`${report.top3[0].english.toUpperCase()}  ·  ${report.top3[0].score}%`, 72, 274);

  // Top 3 pills row
  report.top3.forEach((item, idx) => {
    const py = 314 + idx * 62;
    drawRoundedRect(ctx, 72, py, 670, 50, 14);
    ctx.fillStyle = idx === 0 ? 'rgba(212,69,110,0.24)' : p.innerBg;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? p.accent : p.border;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `700 20px ${FONT_SANS}`;
    ctx.fillText(`0${idx + 1}`, 96, py + 32);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 21px ${FONT_SANS}`;
    ctx.fillText(`${item.label}  ·  ${item.english}`, 144, py + 32);

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${item.score}%`, 718, py + 32);
    ctx.textAlign = 'left';
  });

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 21px ${FONT_SANS}`;
  drawWrappedLines(ctx, report.summary, 72, 538, 668, 34, 4);

  // Right: 12-Axis Radar Card
  drawRoundedRect(ctx, 792, 60, 736, 774, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText('12 维感官与情趣雷达图', 840, 122);
  ctx.fillStyle = p.textMuted;
  ctx.font = `500 16px ${FONT_SANS}`;
  ctx.fillText('12-AXIS KINK & SENSORY RADAR', 840, 150);

  const cx = 1160;
  const cy = 492;
  const maxR = 230;
  const count = report.scores.length;

  // Concentric rings
  [0.25, 0.5, 0.75, 1].forEach((ratio) => {
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI / 2 + (Math.PI * 2 * i) / count;
      const rx = cx + Math.cos(ang) * maxR * ratio;
      const ry = cy + Math.sin(ang) * maxR * ratio;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245, 214, 223, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  // Spokes & Labels
  report.scores.forEach((s, i) => {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / count;
    const x2 = cx + Math.cos(ang) * maxR;
    const y2 = cy + Math.sin(ang) * maxR;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = 'rgba(245, 214, 223, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const lx = cx + Math.cos(ang) * (maxR + 38);
    const ly = cy + Math.sin(ang) * (maxR + 30);
    const isTop = report.top3.some((t) => t.id === s.id);
    ctx.fillStyle = isTop ? '#FDE6C4' : p.textSecondary;
    ctx.font = `${isTop ? 700 : 500} 17px ${FONT_SANS}`;
    ctx.textAlign = Math.cos(ang) > 0.2 ? 'left' : Math.cos(ang) < -0.2 ? 'right' : 'center';
    ctx.fillText(s.label, lx, ly + 6);
  });
  ctx.textAlign = 'left';

  // Data Polygon
  ctx.beginPath();
  report.scores.forEach((s, i) => {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / count;
    const r = (Math.max(8, s.score) / 100) * maxR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(229, 99, 137, 0.34)';
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dots
  report.scores.forEach((s, i) => {
    const ang = -Math.PI / 2 + (Math.PI * 2 * i) / count;
    const r = (Math.max(8, s.score) / 100) * maxR;
    const px = cx + Math.cos(ang) * r;
    const py = cy + Math.sin(ang) * r;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#FDE6C4';
    ctx.fill();
  });

  return canvas.toDataURL('image/png');
}

/**
 * X (Twitter) 16:9 Bilingual Card (1600 × 900) for Dual Control (SES × SIS)
 */
export async function generateDualControlXPosterDataUrl(
  report: DualControlReport,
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

  const glow = ctx.createRadialGradient(1200, 280, 40, 1200, 280, 700);
  glow.addColorStop(0, p.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  await drawProPlusHeaderAndQr(
    ctx,
    p,
    'DUAL CONTROL · SES × SIS',
    '测测你的情欲油门与心理刹车',
    'Scan QR to test your Gas (SES) & Brake (SIS)',
    nickname
  );

  // Left: Title & 3 Axis Bars
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 20px ${FONT_SANS}`;
  ctx.fillText(report.quadrantEnglish.toUpperCase(), 72, 168);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 44px ${FONT_SERIF}`;
  ctx.fillText(report.quadrantTitle, 72, 232);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 21px ${FONT_SANS}`;
  drawWrappedLines(ctx, report.summary, 72, 284, 668, 33, 3);

  const metrics = [
    { label: 'SES 兴奋油门（唤醒敏感度）', value: report.sesScore, color: '#E56389' },
    { label: 'SIS-1 表现分心刹车', value: report.sis1Score, color: '#D99B6C' },
    { label: 'SIS-2 风险后果刹车', value: report.sis2Score, color: '#9D8AE5' },
  ];

  metrics.forEach((m, idx) => {
    const y = 434 + idx * 78;
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 20px ${FONT_SANS}`;
    ctx.fillText(m.label, 72, y);

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `700 21px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${m.value} / 100`, 740, y);
    ctx.textAlign = 'left';

    drawRoundedRect(ctx, 72, y + 14, 668, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();

    drawRoundedRect(ctx, 72, y + 14, Math.max(16, (668 * m.value) / 100), 14, 7);
    ctx.fillStyle = m.color;
    ctx.fill();
  });

  // Right: 2D Quadrant Plot
  drawRoundedRect(ctx, 800, 60, 728, 774, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 26px ${FONT_SERIF}`;
  ctx.fillText('油门 × 刹车双控象限图', 852, 122);
  ctx.fillStyle = p.textMuted;
  ctx.font = `500 16px ${FONT_SANS}`;
  ctx.fillText('ACCELERATOR (SES) VS. BRAKE (SIS) MAP', 852, 150);

  const qx = 876;
  const qy = 200;
  const qw = 576;
  const qh = 540;

  drawRoundedRect(ctx, qx, qy, qw, qh, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 214, 223, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Midlines at 55% threshold
  const midX = qx + qw * 0.55;
  const midY = qy + qh * (1 - 0.55);
  ctx.setLineDash([8, 8]);
  ctx.beginPath();
  ctx.moveTo(midX, qy);
  ctx.lineTo(midX, qy + qh);
  ctx.moveTo(qx, midY);
  ctx.lineTo(qx + qw, midY);
  ctx.strokeStyle = 'rgba(245, 214, 223, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Quadrant Corner Labels
  ctx.fillStyle = p.textMuted;
  ctx.font = `600 18px ${FONT_SANS}`;
  ctx.fillText('高敏守护 · 慢热高刹车', qx + 22, qy + 38);
  ctx.textAlign = 'right';
  ctx.fillText('冰火拉扯 · 高油门高刹车', qx + qw - 22, qy + 38);
  ctx.textAlign = 'left';
  ctx.fillText('松弛稳燃 · 低油门低刹车', qx + 22, qy + qh - 22);
  ctx.textAlign = 'right';
  ctx.fillText('一触即燃 · 高油门低刹车', qx + qw - 22, qy + qh - 22);
  ctx.textAlign = 'left';

  // Axis captions
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 17px ${FONT_SANS}`;
  ctx.fillText('→ SES 兴奋油门 (0 - 100)', qx + 178, qy + qh + 36);

  // User position dot
  const ux = qx + (report.sesScore / 100) * qw;
  const uy = qy + (1 - report.brakeScore / 100) * qh;

  const dotGlow = ctx.createRadialGradient(ux, uy, 4, ux, uy, 48);
  dotGlow.addColorStop(0, 'rgba(229,99,137,0.75)');
  dotGlow.addColorStop(1, 'rgba(229,99,137,0)');
  ctx.fillStyle = dotGlow;
  ctx.beginPath();
  ctx.arc(ux, uy, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(ux, uy, 12, 0, Math.PI * 2);
  ctx.fillStyle = '#FDE6C4';
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#FDF6F8';
  ctx.font = `700 17px ${FONT_SANS}`;
  const labelLeft = ux > qx + qw - 180;
  ctx.textAlign = labelLeft ? 'right' : 'left';
  ctx.fillText(
    `油门 ${report.sesScore} · 刹车 ${report.brakeScore}`,
    labelLeft ? ux - 18 : ux + 18,
    uy + 6
  );
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

/**
 * X (Twitter) 16:9 Bilingual Card (1600 × 900) for Dark Chemistry
 */
export async function generateDarkChemXPosterDataUrl(
  report: DarkChemReport,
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

  const glow = ctx.createRadialGradient(1200, 220, 40, 1200, 220, 740);
  glow.addColorStop(0, p.glow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  await drawProPlusHeaderAndQr(
    ctx,
    p,
    'DARK CHEMISTRY · 24Q',
    '测测你的暗黑依恋与危险化学反应',
    'Scan QR to reveal your Dark Chemistry Index',
    nickname
  );

  // Left: Big Dark Index + Archetype
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 144px ${FONT_SANS}`;
  ctx.fillText(`${report.darkIndex}`, 72, 272);

  ctx.fillStyle = p.textMuted;
  ctx.font = `600 30px ${FONT_SANS}`;
  const numW = ctx.measureText(`${report.darkIndex}`).width;
  ctx.fillText('/ 100  DARK INDEX', 72 + numW + 18, 264);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 42px ${FONT_SERIF}`;
  ctx.fillText(report.archetypeTitle, 72, 354);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 21px ${FONT_SANS}`;
  ctx.fillText(report.archetypeEnglish.toUpperCase(), 72, 396);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 22px ${FONT_SANS}`;
  drawWrappedLines(ctx, report.summary, 72, 454, 668, 36, 4);

  // Right: 4 Dark Dimensions + Tip Card
  drawRoundedRect(ctx, 800, 60, 728, 774, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 28px ${FONT_SERIF}`;
  ctx.fillText('暗黑依恋四维张力分布', 852, 128);
  ctx.fillStyle = p.textMuted;
  ctx.font = `500 18px ${FONT_SANS}`;
  ctx.fillText('DARK ATTRACTION & TENSION BREAKDOWN', 852, 160);

  report.dimensions.forEach((d, idx) => {
    const y = 228 + idx * 108;
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 23px ${FONT_SANS}`;
    ctx.fillText(d.label, 852, y);

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `700 24px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${d.score}%`, 1476, y);
    ctx.textAlign = 'left';

    const bw = 624;
    drawRoundedRect(ctx, 852, y + 18, bw, 16, 8);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();

    const grad = ctx.createLinearGradient(852, 0, 852 + bw, 0);
    grad.addColorStop(0, p.accentDeep);
    grad.addColorStop(1, p.accent);
    drawRoundedRect(ctx, 852, y + 18, Math.max(18, (bw * d.score) / 100), 16, 8);
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 16px ${FONT_SANS}`;
    ctx.fillText(d.note.slice(0, 35), 852, y + 60);
  });

  // Bottom Tip inside Right Card
  drawRoundedRect(ctx, 852, 668, 624, 118, 20);
  ctx.fillStyle = 'rgba(212,69,110,0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(229,99,137,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.fillText('关系避坑提示 · INSIGHT', 878, 702);
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 18px ${FONT_SANS}`;
  drawWrappedLines(ctx, report.warningTip, 878, 736, 574, 28, 2);

  return canvas.toDataURL('image/png');
}
