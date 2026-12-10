import type { Factor23Report } from '../data/factor23Module';
import type { AssessmentReport } from '../types/assessment';
import type { PosterThemeId } from './exportCard';
import {
  buildP2PChallengeUrl,
  encodeFactor23P2PToken,
  encodeMiluP2PToken,
  renderQrToCanvas,
  type Factor23P2PMatch,
} from './p2pShare';
import { generateFactor23PosterDataUrl } from './suitePoster';
import { generateSharePosterDataUrl } from './exportCard';

export type PosterFormatId = 'xhs_34' | 'douyin_916' | 'x_169' | 'long';

export const POSTER_FORMATS: {
  id: PosterFormatId;
  label: string;
  platform: string;
  ratio: string;
}[] = [
  { id: 'xhs_34', label: '小红书 3:4', platform: '封面爆款', ratio: '1080×1440' },
  { id: 'douyin_916', label: '抖音 9:16', platform: '竖屏挑战', ratio: '1080×1920' },
  { id: 'x_169', label: 'X 横版 16:9', platform: '推特情报卡', ratio: '1600×900' },
  { id: 'long', label: '完整长图', platform: '全维度详单', ratio: '1080×2820+' },
];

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
    border: 'rgba(245, 214, 223, 0.14)',
    accent: '#E56389',
    accentSoft: '#F7C5D3',
    accentDeep: '#8F2246',
    glow: 'rgba(212, 69, 110, 0.36)',
    textPrimary: '#FDF6F8',
    textSecondary: '#DFC6CE',
    textMuted: '#9E828C',
  },
  champagne: {
    bg: '#100B08',
    cardBg: '#1B130F',
    innerBg: 'rgba(255,240,225,0.045)',
    border: 'rgba(244, 220, 196, 0.16)',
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
    border: 'rgba(229, 214, 245, 0.15)',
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

function loadHeroImg(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/hero-milu-noir.jpg';
  });
}

function draw23Radar(
  ctx: CanvasRenderingContext2D,
  factors: { name: string; score: number }[],
  maxScore: number,
  cx: number,
  cy: number,
  maxR: number,
  labelR: number,
  p: Palette,
  fontSize = 18,
  partnerScores?: number[]
) {
  const total = factors.length;
  const ptAt = (idx: number, r: number) => {
    const rad = ((-90 - (idx * 360) / total) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  [5, 10, 15, 20, 25].forEach((ring) => {
    const r = (ring / 25) * maxR;
    ctx.beginPath();
    factors.forEach((_, i) => {
      const pt = ptAt(i, r);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245,214,223,0.16)';
    ctx.lineWidth = ring === 25 ? 1.8 : 1;
    ctx.stroke();
  });

  factors.forEach((_, i) => {
    const edge = ptAt(i, maxR);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(edge.x, edge.y);
    ctx.strokeStyle = 'rgba(245,214,223,0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  // Optional Partner Overlay Polygon (Champagne Gold)
  if (partnerScores && partnerScores.length === total) {
    ctx.beginPath();
    partnerScores.forEach((sc, i) => {
      const pt = ptAt(i, (Math.max(sc, 1.2) / 25) * maxR);
      if (i === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(253, 230, 196, 0.24)';
    ctx.fill();
    ctx.strokeStyle = '#FDE6C4';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Primary Polygon
  ctx.beginPath();
  factors.forEach((f, i) => {
    const pt = ptAt(i, (Math.max(f.score, 1.2) / 25) * maxR);
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = p.glow;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Dots & Labels
  factors.forEach((f, i) => {
    const pt = ptAt(i, (Math.max(f.score, 1.2) / 25) * maxR);
    const isPeak = maxScore > 0 && f.score === maxScore;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isPeak ? 6 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = isPeak ? '#FDE6C4' : p.accentSoft;
    ctx.fill();

    const lp = ptAt(i, labelR);
    ctx.font = `${isPeak ? 700 : 500} ${fontSize}px ${FONT_SANS}`;
    if (isPeak) {
      const pw = ctx.measureText(f.name).width + 18;
      drawRoundedRect(ctx, lp.x - pw / 2, lp.y - fontSize * 0.85, pw, fontSize * 1.5, 7);
      ctx.fillStyle = '#FDE6C4';
      ctx.fill();
      ctx.fillStyle = '#1B110C';
    } else {
      ctx.fillStyle = p.textPrimary;
    }
    ctx.textAlign = 'center';
    ctx.fillText(f.name, lp.x, lp.y + fontSize * 0.3);
  });
  ctx.textAlign = 'left';
}

function draw8Radar(
  ctx: CanvasRenderingContext2D,
  dims: { shortLabel: string; score: number }[],
  cx: number,
  cy: number,
  maxR: number,
  labelR: number,
  p: Palette,
  fontSize = 20
) {
  const step = (Math.PI * 2) / dims.length;
  [0.25, 0.5, 0.75, 1].forEach((fac) => {
    ctx.beginPath();
    dims.forEach((_, idx) => {
      const a = idx * step - Math.PI / 2;
      const x = cx + Math.cos(a) * maxR * fac;
      const y = cy + Math.sin(a) * maxR * fac;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245,214,223,0.16)';
    ctx.lineWidth = fac === 1 ? 1.8 : 1;
    ctx.stroke();
  });

  ctx.beginPath();
  dims.forEach((d, idx) => {
    const a = idx * step - Math.PI / 2;
    const r = (Math.max(d.score, 8) / 100) * maxR;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = p.glow;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  dims.forEach((d, idx) => {
    const a = idx * step - Math.PI / 2;
    const lx = cx + Math.cos(a) * labelR;
    const ly = cy + Math.sin(a) * labelR;
    ctx.textAlign = 'center';
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 ${fontSize}px ${FONT_SANS}`;
    ctx.fillText(d.shortLabel, lx, ly);
    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 ${fontSize - 3}px ${FONT_SANS}`;
    ctx.fillText(`${d.score}%`, lx, ly + fontSize + 2);
  });
  ctx.textAlign = 'left';
}

async function paintAmbientBg(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  p: Palette,
  heroH: number
) {
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  const img = await loadHeroImg();
  if (img) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, heroH);
    ctx.clip();
    const scale = Math.max(width / img.width, heroH / img.height);
    ctx.drawImage(
      img,
      (width - img.width * scale) / 2,
      (heroH - img.height * scale) / 2,
      img.width * scale,
      img.height * scale
    );
    ctx.restore();

    const vig = ctx.createLinearGradient(0, 0, 0, heroH);
    vig.addColorStop(0, 'rgba(13,9,12,0.45)');
    vig.addColorStop(0.6, 'rgba(13,9,12,0.75)');
    vig.addColorStop(1, p.bg);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, heroH);
  }

  const g = ctx.createRadialGradient(width * 0.8, height * 0.25, 40, width * 0.8, height * 0.25, width * 0.7);
  g.addColorStop(0, p.glow);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Generates platform-native viral poster for Factor23 (3:4 Xiaohongshu / 9:16 Douyin / 16:9 X / Long)
 */
export async function generateFactor23ViralPoster(params: {
  report: Factor23Report;
  format: PosterFormatId;
  theme: PosterThemeId;
  nickname: string;
}): Promise<string> {
  const { report, format, theme, nickname } = params;
  if (format === 'long') {
    return generateFactor23PosterDataUrl(report, theme, nickname);
  }

  const p = PALETTES[theme];
  const token = encodeFactor23P2PToken(report, nickname);
  const qrUrl = buildP2PChallengeUrl(token);
  const top1 = report.topFactors[0];
  const top3 = report.topFactors.slice(0, 3);
  const displayNick = nickname.trim() ? `@${nickname.trim().slice(0, 12)}` : '暗夜麋鹿 · 23维测评';

  // ---- X (Twitter) 16:9 Horizontal Dark Intelligence Card (1600 × 900) ----
  if (format === 'x_169') {
    const width = 1600;
    const height = 900;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    await paintAmbientBg(ctx, width, height, p, 900);

    // Subtle dark overlay for crisp readability
    ctx.fillStyle = 'rgba(13, 9, 12, 0.56)';
    ctx.fillRect(0, 0, width, height);

    // Left Column Info
    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.fillText(`MILU MIDNIGHT 23-FACTOR  ·  ${displayNick}`, 72, 92);

    const pill = `PEAK FACTOR · ${top1.code} ${top1.name} (${top1.score}/25)`;
    ctx.font = `700 22px ${FONT_SANS}`;
    const pw = ctx.measureText(pill).width + 44;
    drawRoundedRect(ctx, 72, 132, pw, 48, 24);
    ctx.fillStyle = '#FDE6C4';
    ctx.fill();
    ctx.fillStyle = '#1B110C';
    ctx.fillText(pill, 94, 164);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 66px ${FONT_SERIF}`;
    ctx.fillText(`我的暗夜峰值：${top1.name}`, 72, 268);

    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 24px ${FONT_SANS}`;
    ctx.fillText(`Top 3 显性偏好：${top3.map((f) => `${f.name} ${f.score}`).join('  /  ')}`, 72, 326);

    // Top 5 Compact Bars
    report.topFactors.slice(0, 5).forEach((f, idx) => {
      const y = 384 + idx * 62;
      ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.textPrimary;
      ctx.font = `600 22px ${FONT_SANS}`;
      ctx.fillText(`${f.code}  ${f.name}`, 72, y);

      ctx.fillStyle = p.accentSoft;
      ctx.textAlign = 'right';
      ctx.fillText(`${f.score}/25`, 680, y);
      ctx.textAlign = 'left';

      drawRoundedRect(ctx, 72, y + 14, 608, 12, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fill();
      drawRoundedRect(ctx, 72, y + 14, Math.max(20, (608 * f.score) / 25), 12, 6);
      ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.accent;
      ctx.fill();
    });

    // Bottom-left QR P2P Challenge Card
    drawRoundedRect(ctx, 72, 704, 608, 134, 24);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    await renderQrToCanvas(ctx, qrUrl, 92, 719, 104, '#100B0E', '#FDF6F8');
    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 24px ${FONT_SERIF}`;
    ctx.fillText('扫码接受 P2P 暗夜同频挑战', 220, 758);
    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 19px ${FONT_SANS}`;
    ctx.fillText('测完 23 维星芒，自动叠加双人雷达看契合度', 220, 796);
    ctx.fillStyle = p.accentSoft;
    ctx.font = `500 17px ${FONT_SANS}`;
    ctx.fillText('Scan QR to overlay our 23-Factor Radar', 220, 824);

    // Right Column Giant Starburst Radar Card
    drawRoundedRect(ctx, 736, 56, 796, 788, 36);
    ctx.fillStyle = 'rgba(24, 16, 22, 0.88)';
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    draw23Radar(ctx, report.factors, report.maxScore, 1134, 454, 272, 332, p, 20);
    return canvas.toDataURL('image/png');
  }

  // ---- Xiaohongshu 3:4 (1080 × 1440) OR Douyin 9:16 (1080 × 1920) ----
  const isDouyin = format === 'douyin_916';
  const width = 1080;
  const height = isDouyin ? 1920 : 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  await paintAmbientBg(ctx, width, height, p, isDouyin ? 540 : 420);

  // Top Header
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(`暗夜麋鹿 · ${isDouyin ? '抖音挑战版' : '小红书爆款封面'}`, 64, 84);

  ctx.textAlign = 'right';
  ctx.fillStyle = p.textSecondary;
  ctx.fillText(displayNick, width - 64, 84);
  ctx.textAlign = 'left';

  // High-CTR Viral Hook Title
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 ${isDouyin ? 60 : 54}px ${FONT_SERIF}`;
  ctx.fillText(`测完 23 维，最高竟是「${top1.name}」`, 64, isDouyin ? 196 : 178);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `600 26px ${FONT_SANS}`;
  ctx.fillText(
    `TOP 3：${top3.map((f) => `${f.code}·${f.name} ${f.score}分`).join('   |   ')}`,
    64,
    isDouyin ? 252 : 228
  );

  // Centerpiece Radar Card
  const radarY = isDouyin ? 296 : 264;
  const radarH = isDouyin ? 804 : 748;
  drawRoundedRect(ctx, 64, radarY, width - 128, radarH, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  draw23Radar(
    ctx,
    report.factors,
    report.maxScore,
    width / 2,
    radarY + radarH / 2 + 4,
    isDouyin ? 276 : 254,
    isDouyin ? 334 : 310,
    p,
    isDouyin ? 21 : 20
  );

  // Douyin Extra Top 5 Bars Section
  if (isDouyin) {
    const barCardY = radarY + radarH + 26;
    drawRoundedRect(ctx, 64, barCardY, width - 128, 496, 32);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 26px ${FONT_SERIF}`;
    ctx.fillText('我的暗夜 Top 5 显性偏好', 108, barCardY + 56);

    report.topFactors.slice(0, 5).forEach((f, idx) => {
      const y = barCardY + 114 + idx * 74;
      ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.textPrimary;
      ctx.font = `600 23px ${FONT_SANS}`;
      ctx.fillText(`${f.code} · ${f.name}（${f.category}）`, 108, y);

      ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.accentSoft;
      ctx.font = `700 23px ${FONT_SANS}`;
      ctx.textAlign = 'right';
      ctx.fillText(`${f.score} / 25`, width - 108, y);
      ctx.textAlign = 'left';

      const bw = width - 216;
      drawRoundedRect(ctx, 108, y + 16, bw, 13, 6.5);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      drawRoundedRect(ctx, 108, y + 16, Math.max(20, (bw * f.score) / 25), 13, 6.5);
      ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.accent;
      ctx.fill();
    });
  }

  // Bottom Viral P2P QR Dock
  const qrCardH = 224;
  const qrCardY = height - qrCardH - 58;
  drawRoundedRect(ctx, 64, qrCardY, width - 128, qrCardH, 30);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  await renderQrToCanvas(ctx, qrUrl, width - 64 - 36 - 160, qrCardY + 32, 160, '#100B0E', '#FDF6F8');

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 22px ${FONT_SANS}`;
  ctx.fillText('P2P 暗夜同频挑战 · 扫码即测', 108, qrCardY + 66);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 34px ${FONT_SERIF}`;
  ctx.fillText('敢不敢测测你和我的契合度？', 108, qrCardY + 118);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 21px ${FONT_SANS}`;
  ctx.fillText('扫码完成 23 维星芒测试，自动叠加双人雷达', 108, qrCardY + 164);

  ctx.fillStyle = p.textMuted;
  ctx.font = `400 18px ${FONT_SANS}`;
  ctx.fillText('纯本地隐私计算 · 评论区晒出你的最高分因子', 108, qrCardY + 196);

  return canvas.toDataURL('image/png');
}

/**
 * Generates platform-native viral poster for Milu 8-Dim (3:4 / 9:16 / 16:9 / Long)
 */
export async function generateMiluViralPoster(params: {
  report: AssessmentReport;
  format: PosterFormatId;
  theme: PosterThemeId;
  nickname: string;
}): Promise<string> {
  const { report, format, theme, nickname } = params;
  if (format === 'long') {
    return generateSharePosterDataUrl(report, {
      theme,
      nickname,
      showDetailedScores: true,
    });
  }

  const p = PALETTES[theme];
  const token = encodeMiluP2PToken(report, nickname);
  const qrUrl = buildP2PChallengeUrl(token);
  const displayNick = nickname.trim() ? `@${nickname.trim().slice(0, 12)}` : '暗夜麋鹿 · 八维原型';

  if (format === 'x_169') {
    const width = 1600;
    const height = 900;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;
    await paintAmbientBg(ctx, width, height, p, 900);
    ctx.fillStyle = 'rgba(13,9,12,0.58)';
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.fillText(`MILU INTIMACY ARCHETYPE  ·  ${displayNick}`, 72, 92);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 66px ${FONT_SERIF}`;
    ctx.fillText(report.archetype.deerName, 72, 200);

    ctx.fillStyle = p.accent;
    ctx.font = `600 32px ${FONT_SERIF}`;
    ctx.fillText(`${report.archetype.title}  ·  ${report.archetype.roleTag}`, 72, 256);

    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 24px ${FONT_SANS}`;
    ctx.fillText(`权力光谱：${report.powerDynamic.label}`, 72, 322);
    ctx.fillText(`灵肉象限：${report.sensualQuadrant.label}`, 72, 364);
    ctx.fillText(`最佳搭档：${report.archetype.bestMatch}`, 72, 406);

    // Tags
    let tx = 72;
    ctx.font = `500 21px ${FONT_SANS}`;
    report.archetype.tags.forEach((tag) => {
      const w = ctx.measureText(tag).width + 38;
      drawRoundedRect(ctx, tx, 444, w, 42, 21);
      ctx.fillStyle = p.innerBg;
      ctx.fill();
      ctx.strokeStyle = p.border;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = p.accentSoft;
      ctx.fillText(tag, tx + 19, 472);
      tx += w + 14;
    });

    // Bottom QR Box
    drawRoundedRect(ctx, 72, 692, 620, 146, 24);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    await renderQrToCanvas(ctx, qrUrl, 94, 712, 106, '#100B0E', '#FDF6F8');
    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 25px ${FONT_SERIF}`;
    ctx.fillText('扫码测出你的暗夜麋鹿原型', 226, 756);
    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 19px ${FONT_SANS}`;
    ctx.fillText('8 大亲密维度 · 10 种暗夜原型 · 纯本地隐私', 226, 796);

    // Right Radar Card
    drawRoundedRect(ctx, 744, 56, 788, 788, 36);
    ctx.fillStyle = 'rgba(24,16,22,0.88)';
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();
    draw8Radar(ctx, report.dimensions, 1138, 450, 248, 314, p, 22);

    return canvas.toDataURL('image/png');
  }

  // 3:4 Xiaohongshu or 9:16 Douyin
  const isDouyin = format === 'douyin_916';
  const width = 1080;
  const height = isDouyin ? 1920 : 1440;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  await paintAmbientBg(ctx, width, height, p, isDouyin ? 520 : 400);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(`暗夜麋鹿性偏好 · ${isDouyin ? '抖音竖屏卡' : '小红书 3:4 封面'}`, 64, 82);
  ctx.textAlign = 'right';
  ctx.fillText(displayNick, width - 64, 82);
  ctx.textAlign = 'left';

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 62px ${FONT_SERIF}`;
  ctx.fillText(`${report.archetype.deerName} · ${report.archetype.title}`, 64, 186);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `600 24px ${FONT_SANS}`;
  ctx.fillText(`${report.archetype.roleTag}   |   ${report.sensualQuadrant.label}`, 64, 236);

  const radarY = 276;
  const radarH = isDouyin ? 780 : 736;
  drawRoundedRect(ctx, 64, radarY, width - 128, radarH, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  draw8Radar(
    ctx,
    report.dimensions,
    width / 2,
    radarY + radarH / 2 - 4,
    isDouyin ? 248 : 230,
    isDouyin ? 314 : 292,
    p,
    22
  );

  if (isDouyin) {
    const infoY = radarY + radarH + 26;
    drawRoundedRect(ctx, 64, infoY, width - 128, 494, 32);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.font = `600 23px ${FONT_SANS}`;
    ctx.fillText('亲密升温密码 & 高契合搭档', 108, infoY + 58);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `400 25px ${FONT_SANS}`;
    ctx.fillText(report.archetype.chemistryTip.slice(0, 34), 108, infoY + 114);
    if (report.archetype.chemistryTip.length > 34) {
      ctx.fillText(report.archetype.chemistryTip.slice(34), 108, infoY + 154);
    }

    ctx.fillStyle = '#FDE6C4';
    ctx.font = `600 28px ${FONT_SERIF}`;
    ctx.fillText(`最佳搭档：${report.archetype.bestMatch}`, 108, infoY + 236);

    const top4 = [...report.dimensions].sort((a, b) => b.score - a.score).slice(0, 4);
    top4.forEach((d, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 108 + col * 442;
      const by = infoY + 306 + row * 86;
      ctx.fillStyle = p.textPrimary;
      ctx.font = `600 21px ${FONT_SANS}`;
      ctx.fillText(d.label, bx, by);
      ctx.fillStyle = p.accentSoft;
      ctx.textAlign = 'right';
      ctx.fillText(`${d.score}%`, bx + 402, by);
      ctx.textAlign = 'left';

      drawRoundedRect(ctx, bx, by + 14, 402, 12, 6);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fill();
      drawRoundedRect(ctx, bx, by + 14, Math.max(18, (402 * d.score) / 100), 12, 6);
      ctx.fillStyle = p.accent;
      ctx.fill();
    });
  }

  const qrCardH = 224;
  const qrCardY = height - qrCardH - 58;
  drawRoundedRect(ctx, 64, qrCardY, width - 128, qrCardH, 30);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  await renderQrToCanvas(ctx, qrUrl, width - 64 - 36 - 160, qrCardY + 32, 160, '#100B0E', '#FDF6F8');
  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 22px ${FONT_SANS}`;
  ctx.fillText('暗夜麋鹿 · 扫码测出你的原型', 108, qrCardY + 66);
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 34px ${FONT_SERIF}`;
  ctx.fillText('看看你是哪一种暗夜麋鹿？', 108, qrCardY + 118);
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 21px ${FONT_SANS}`;
  ctx.fillText(`寻找高契合搭档：${report.archetype.bestMatch.split(' / ')[0]}`, 108, qrCardY + 164);

  return canvas.toDataURL('image/png');
}

/**
 * Generates Dual-Overlay P2P Compatibility Poster (1080 × 1560)
 */
export async function generateDualFactor23Poster(params: {
  myReport: Factor23Report;
  myName: string;
  match: Factor23P2PMatch;
  theme: PosterThemeId;
}): Promise<string> {
  const { myReport, myName, match, theme } = params;
  const p = PALETTES[theme];
  const width = 1080;
  const height = 1560;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  await paintAmbientBg(ctx, width, height, p, 420);

  const labelA = myName.trim() || '我';
  const labelB = match.partnerName;
  const qrUrl = buildP2PChallengeUrl(encodeFactor23P2PToken(myReport, labelA));

  ctx.textAlign = 'center';
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 24px ${FONT_SANS}`;
  ctx.fillText(`P2P 23维双人叠加星芒  ·  ${labelA} × ${labelB}`, width / 2, 92);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 104px ${FONT_SANS}`;
  ctx.fillText(`${match.compatibility}%`, width / 2, 212);

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 38px ${FONT_SERIF}`;
  ctx.fillText(match.title, width / 2, 272);
  ctx.textAlign = 'left';

  // Legend pills
  ctx.font = `600 20px ${FONT_SANS}`;
  ctx.fillStyle = p.accent;
  ctx.fillRect(300, 304, 18, 18);
  ctx.fillStyle = p.textPrimary;
  ctx.fillText(`${labelA}（绯红星芒）`, 328, 320);

  ctx.fillStyle = '#FDE6C4';
  ctx.fillRect(580, 304, 18, 18);
  ctx.fillStyle = p.textPrimary;
  ctx.fillText(`${labelB}（暗金星芒）`, 608, 320);

  // Dual Overlay 23-axis Radar Card
  drawRoundedRect(ctx, 64, 356, width - 128, 760, 34);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  draw23Radar(
    ctx,
    myReport.factors,
    myReport.maxScore,
    width / 2,
    738,
    256,
    312,
    p,
    20,
    match.partnerScores
  );

  // Bottom Sparks + QR
  drawRoundedRect(ctx, 64, 1144, width - 128, 348, 30);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 2;
  ctx.stroke();

  await renderQrToCanvas(ctx, qrUrl, width - 64 - 36 - 170, 1232, 170, '#100B0E', '#FDF6F8');

  ctx.fillStyle = '#FDE6C4';
  ctx.font = `700 23px ${FONT_SANS}`;
  ctx.fillText('双人暗夜火花解码', 108, 1200);

  let y = 1248;
  ctx.font = `500 21px ${FONT_SANS}`;
  if (match.complementarySparks.length > 0) {
    match.complementarySparks.slice(0, 2).forEach((sp) => {
      ctx.fillStyle = p.textPrimary;
      ctx.fillText(`⚡ ${sp.label}`, 108, y);
      y += 38;
    });
  }
  if (match.sharedPeaks.length > 0) {
    ctx.fillStyle = p.accentSoft;
    ctx.fillText(
      `♥ 共同高分：${match.sharedPeaks.map((s) => s.name).join(' / ')}`,
      108,
      y + 6
    );
  }

  ctx.fillStyle = p.textMuted;
  ctx.font = `400 19px ${FONT_SANS}`;
  ctx.fillText('扫码向我发起你的 23 维星芒叠加挑战 →', 108, 1446);

  return canvas.toDataURL('image/png');
}
