import type { AssessmentReport } from '../types/assessment';

export type PosterThemeId = 'velvet' | 'champagne' | 'obsidian';

export interface PosterOptions {
  theme: PosterThemeId;
  nickname?: string;
  /** true = Full long-form report poster (all 8 dims + quadrant + 6 sub-traits + deep analysis); false = 9:16 concise privacy card */
  showDetailedScores: boolean;
}

interface PosterPalette {
  bg: string;
  cardBg: string;
  innerBg: string;
  cardBorder: string;
  accent: string;
  accentSoft: string;
  accentDeep: string;
  glowRgba: string;
  polygonFill: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
}

export const POSTER_THEMES: { id: PosterThemeId; label: string; swatch: string }[] = [
  { id: 'velvet', label: '午夜绯绒', swatch: '#D4456E' },
  { id: 'champagne', label: '微醺暗金', swatch: '#D49463' },
  { id: 'obsidian', label: '星夜暮紫', swatch: '#B35B8C' },
];

const PALETTES: Record<PosterThemeId, PosterPalette> = {
  velvet: {
    bg: '#0D090C',
    cardBg: '#181016',
    innerBg: 'rgba(255, 255, 255, 0.04)',
    cardBorder: 'rgba(245, 214, 223, 0.14)',
    accent: '#E56389',
    accentSoft: '#F7C5D3',
    accentDeep: '#8F2246',
    glowRgba: 'rgba(212, 69, 110, 0.34)',
    polygonFill: 'rgba(212, 69, 110, 0.30)',
    textPrimary: '#FDF6F8',
    textSecondary: '#DFC6CE',
    textMuted: '#9E828C',
  },
  champagne: {
    bg: '#100B08',
    cardBg: '#1B130F',
    innerBg: 'rgba(255, 240, 225, 0.045)',
    cardBorder: 'rgba(244, 220, 196, 0.16)',
    accent: '#D99B6C',
    accentSoft: '#F7DEC8',
    accentDeep: '#8C4E2B',
    glowRgba: 'rgba(217, 155, 108, 0.28)',
    polygonFill: 'rgba(217, 155, 108, 0.28)',
    textPrimary: '#FDF8F3',
    textSecondary: '#E3CFC0',
    textMuted: '#A68F7E',
  },
  obsidian: {
    bg: '#0A0912',
    cardBg: '#141221',
    innerBg: 'rgba(235, 220, 255, 0.045)',
    cardBorder: 'rgba(229, 214, 245, 0.15)',
    accent: '#C96CA0',
    accentSoft: '#F1CBE2',
    accentDeep: '#6B2A59',
    glowRgba: 'rgba(181, 91, 145, 0.30)',
    polygonFill: 'rgba(181, 91, 145, 0.28)',
    textPrimary: '#F9F6FD',
    textSecondary: '#D8CCE3',
    textMuted: '#978AA6',
  },
};

const NO_BREAK_START = new Set(['。', '，', '、', '！', '？', '；', '：', '）', '》', '”', '%']);

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 5
): number {
  const chars = Array.from(text);
  let line = '';
  let currentY = y;
  let lineCount = 0;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const testLine = line + ch;
    const exceeds = ctx.measureText(testLine).width > maxWidth;
    if (exceeds && line.length > 0 && !NO_BREAK_START.has(ch)) {
      lineCount += 1;
      if (lineCount >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currentY);
        return currentY + lineHeight;
      }
      ctx.fillText(line, x, currentY);
      line = ch;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }
  return currentY;
}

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

function loadHeroImage(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = '/hero-milu-noir.jpg';
  });
}

function drawAntlerMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  const s = size / 24;
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2 * s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const paths: [number, number][][] = [
    [
      [12, 20],
      [12, 13],
    ],
    [
      [12, 13],
      [7, 8.5],
      [7, 4],
    ],
    [
      [7, 8.5],
      [4, 7],
    ],
    [
      [12, 13],
      [17, 8.5],
      [17, 4],
    ],
    [
      [17, 8.5],
      [20, 7],
    ],
    [
      [9.5, 11],
      [9.5, 6.5],
    ],
    [
      [14.5, 11],
      [14.5, 6.5],
    ],
  ];

  paths.forEach((pts) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * s, py * s);
      else ctx.lineTo(px * s, py * s);
    });
    ctx.stroke();
  });

  ctx.restore();
}

function drawRadarAndPowerCard(
  ctx: CanvasRenderingContext2D,
  report: AssessmentReport,
  p: PosterPalette,
  fontStack: string,
  serifStack: string,
  cardY: number,
  showScores: boolean
): number {
  const width = 1080;
  const cardH = 610;
  drawRoundedRect(ctx, 64, cardY, width - 128, cardH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header
  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 25px ${serifStack}`;
  ctx.fillText('八维性偏好丝绒图谱', 108, cardY + 54);

  // Dom / Sub score chips
  if (showScores) {
    const domChip = `主导 ${report.powerDynamic.domScore}`;
    const subChip = `臣服 ${report.powerDynamic.subScore}`;
    ctx.font = `600 18px ${fontStack}`;
    const subW = ctx.measureText(subChip).width + 32;
    const domW = ctx.measureText(domChip).width + 32;

    drawRoundedRect(ctx, width - 108 - subW, cardY + 28, subW, 36, 18);
    ctx.fillStyle = p.innerBg;
    ctx.fill();
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = p.textSecondary;
    ctx.fillText(subChip, width - 108 - subW + 16, cardY + 52);

    drawRoundedRect(ctx, width - 108 - subW - 12 - domW, cardY + 28, domW, 36, 18);
    ctx.fillStyle = p.polygonFill;
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = p.accentSoft;
    ctx.fillText(domChip, width - 108 - subW - 12 - domW + 16, cardY + 52);
  } else {
    ctx.fillStyle = p.accent;
    ctx.font = `600 20px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillText(report.sensualQuadrant.label, width - 108, cardY + 54);
    ctx.textAlign = 'left';
  }

  // 8-axis Radar Centered with generous margin above Dom/Sub track
  const cx = width / 2;
  const cy = cardY + 258;
  const maxR = 140;
  const dims = report.dimensions;
  const step = (Math.PI * 2) / dims.length;

  [0.25, 0.5, 0.75, 1].forEach((factor) => {
    ctx.beginPath();
    dims.forEach((_, idx) => {
      const a = idx * step - Math.PI / 2;
      const px = cx + Math.cos(a) * maxR * factor;
      const py = cy + Math.sin(a) * maxR * factor;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245, 214, 223, 0.16)';
    ctx.lineWidth = factor === 1 ? 2 : 1.2;
    ctx.stroke();
  });

  dims.forEach((_, idx) => {
    const a = idx * step - Math.PI / 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
    ctx.strokeStyle = 'rgba(245, 214, 223, 0.13)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  });

  ctx.beginPath();
  dims.forEach((d, idx) => {
    const a = idx * step - Math.PI / 2;
    const r = (Math.max(d.score, 8) / 100) * maxR;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = p.polygonFill;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  dims.forEach((d, idx) => {
    const a = idx * step - Math.PI / 2;
    const r = (Math.max(d.score, 8) / 100) * maxR;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = p.textPrimary;
    ctx.fill();
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    const lx = cx + Math.cos(a) * (maxR + 46);
    const ly = cy + Math.sin(a) * (maxR + 36);
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 20px ${fontStack}`;
    ctx.textAlign = 'center';
    ctx.fillText(d.shortLabel, lx, ly);

    if (showScores) {
      ctx.fillStyle = p.accentSoft;
      ctx.font = `600 17px ${fontStack}`;
      ctx.fillText(`${d.score}分`, lx, ly + 22);
    }
  });
  ctx.textAlign = 'left';

  // Divider above power bar
  ctx.beginPath();
  ctx.moveTo(108, cardY + 482);
  ctx.lineTo(width - 108, cardY + 482);
  ctx.strokeStyle = 'rgba(245, 214, 223, 0.1)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Dom / Switch / Sub Power Track
  const trackY = cardY + 544;
  const trackX = 108;
  const trackW = width - 216;
  ctx.fillStyle = p.textMuted;
  ctx.font = `600 19px ${fontStack}`;
  ctx.fillText('纯主导 Dom', trackX, trackY - 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = p.accentSoft;
  ctx.fillText(report.powerDynamic.label, width / 2, trackY - 20);
  ctx.textAlign = 'right';
  ctx.fillStyle = p.textMuted;
  ctx.fillText('纯臣服 Sub', trackX + trackW, trackY - 20);
  ctx.textAlign = 'left';

  drawRoundedRect(ctx, trackX, trackY, trackW, 14, 7);
  const trackGrad = ctx.createLinearGradient(trackX, 0, trackX + trackW, 0);
  trackGrad.addColorStop(0, p.accent);
  trackGrad.addColorStop(0.5, p.accentDeep);
  trackGrad.addColorStop(1, p.accentSoft);
  ctx.fillStyle = trackGrad;
  ctx.fill();

  const dotX = trackX + (report.powerDynamic.balancePosition / 100) * trackW;
  ctx.beginPath();
  ctx.arc(dotX, trackY + 7, 13, 0, Math.PI * 2);
  ctx.fillStyle = p.textPrimary;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  return cardY + cardH;
}

/**
 * Generates either:
 * - Full Long-Form Report Poster (1080 × 2880): includes ALL 8 dimensions, Radar, Dom/Sub spectrum,
 *   Romance×Sensuality 2D quadrant, ALL 6 sub-trait heat bars, Deep Analysis, Chemistry Tip, Best Match & SSC advice.
 * - Concise Privacy Card (1080 × 1920, 9:16): hides exact scores for public Moments/Stories sharing.
 */
export async function generateSharePosterDataUrl(
  report: AssessmentReport,
  options: PosterOptions
): Promise<string> {
  const width = 1080;
  const isFull = options.showDetailedScores;
  const height = isFull ? 2880 : 1920;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = PALETTES[options.theme];
  const fontStack = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
  const serifStack = '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';

  // 1. Base Fill
  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Top Bespoke Nocturnal Hero Photo Header
  const heroH = 540;
  const heroImg = await loadHeroImage();
  if (heroImg) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, heroH);
    ctx.clip();
    const scale = Math.max(width / heroImg.width, heroH / heroImg.height);
    const drawW = heroImg.width * scale;
    const drawH = heroImg.height * scale;
    ctx.drawImage(heroImg, (width - drawW) / 2, (heroH - drawH) / 2 - 20, drawW, drawH);
    ctx.restore();

    const vig = ctx.createLinearGradient(0, 0, 0, heroH);
    vig.addColorStop(0, 'rgba(13, 9, 12, 0.34)');
    vig.addColorStop(0.55, 'rgba(13, 9, 12, 0.56)');
    vig.addColorStop(1, p.bg);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, heroH);
  }

  // Ambient Radial Glows
  const glow1 = ctx.createRadialGradient(860, 420, 40, 860, 420, 620);
  glow1.addColorStop(0, p.glowRgba);
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, width, height);

  if (isFull) {
    const glow2 = ctx.createRadialGradient(180, 1980, 40, 180, 1980, 680);
    glow2.addColorStop(0, p.glowRgba);
    glow2.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 1200, width, height - 1200);
  }

  // 3. Top Masthead Bar
  drawRoundedRect(ctx, 64, 52, 54, 54, 15);
  ctx.fillStyle = p.accentDeep;
  ctx.fill();
  drawAntlerMark(ctx, 91, 79, 32, '#FFFFFF');

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 25px ${serifStack}`;
  ctx.fillText('麋鹿性偏好测试', 136, 79);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 17px ${fontStack}`;
  ctx.fillText('MILU MIDNIGHT COMPLETE REPORT', 136, 104);

  const rightTag = options.nickname?.trim()
    ? `@${options.nickname.trim().slice(0, 14)}`
    : report.mode === 'full'
      ? `完整 ${report.totalCount} 题深度版`
      : `微醺 ${report.totalCount} 题速测版`;
  ctx.font = `600 20px ${fontStack}`;
  const rtW = ctx.measureText(rightTag).width + 44;
  drawRoundedRect(ctx, width - 64 - rtW, 56, rtW, 44, 22);
  ctx.fillStyle = 'rgba(13, 9, 12, 0.68)';
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = p.accentSoft;
  ctx.fillText(rightTag, width - 64 - rtW + 22, 85);

  // 4. Archetype Hero Block
  const rolePill = report.archetype.roleTag;
  ctx.font = `600 21px ${fontStack}`;
  const rpW = ctx.measureText(rolePill).width + 46;
  drawRoundedRect(ctx, 64, 306, rpW, 44, 22);
  ctx.fillStyle = p.accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(rolePill, 87, 335);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 60px ${serifStack}`;
  ctx.fillText(report.archetype.deerName, 64, 422);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 31px ${serifStack}`;
  ctx.fillText(report.archetype.title, 64, 472);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 18px ${fontStack}`;
  ctx.fillText(report.archetype.englishSubtitle.toUpperCase(), 64, 508);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 25px ${fontStack}`;
  wrapText(ctx, report.archetype.summary, 64, 562, width - 128, 38, 3);

  // Keyword Tags
  let pillX = 64;
  const pillY = 660;
  ctx.font = `500 20px ${fontStack}`;
  report.archetype.tags.forEach((tag) => {
    const tw = ctx.measureText(tag).width + 38;
    drawRoundedRect(ctx, pillX, pillY, tw, 40, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = p.accentSoft;
    ctx.fillText(tag, pillX + 19, pillY + 27);
    pillX += tw + 14;
  });

  // 5. Card 1: 8-Axis Radar + Power Dynamic Bar
  const afterRadarY = drawRadarAndPowerCard(
    ctx,
    report,
    p,
    fontStack,
    serifStack,
    730,
    isFull
  );

  if (!isFull) {
    // Concise 9:16 Privacy Mode Bottom Card
    const cardY = afterRadarY + 28;
    const cardH = 446;
    drawRoundedRect(ctx, 64, cardY, width - 128, cardH, 32);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = p.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = p.accent;
    ctx.font = `600 22px ${fontStack}`;
    ctx.fillText('亲密升温开关 · 隐私精简版', 108, cardY + 56);

    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 24px ${fontStack}`;
    const afterChem = wrapText(
      ctx,
      report.archetype.chemistryTip,
      108,
      cardY + 106,
      width - 216,
      38,
      3
    );

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 22px ${fontStack}`;
    ctx.fillText('高契合搭档原型', 108, afterChem + 28);

    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 26px ${serifStack}`;
    const afterMatch = wrapText(
      ctx,
      report.archetype.bestMatch,
      108,
      afterChem + 72,
      width - 216,
      38,
      2
    );

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 21px ${fontStack}`;
    wrapText(
      ctx,
      report.powerDynamic.description,
      108,
      afterMatch + 22,
      width - 216,
      34,
      2
    );

    // Footer
    const dateStr = new Date(report.createdAt).toLocaleDateString('zh-CN');
    ctx.fillStyle = p.textMuted;
    ctx.font = `400 20px ${fontStack}`;
    ctx.fillText(`生成日期 ${dateStr} · 麋鹿性偏好测试（暗夜隐私卡）`, 64, height - 62);
    ctx.fillStyle = p.accentSoft;
    ctx.font = `500 20px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillText('安全 · 理智 · 知情同意', width - 64, height - 62);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  }

  // =========================================================================
  // FULL LONG-FORM REPORT POSTER SECTIONS (ALL REPORT DATA INCLUDED!)
  // =========================================================================

  // 6. Card 2: ALL 8 Core Dimensions Complete Grid (2 cols × 4 rows)
  const dimsCardY = afterRadarY + 28;
  const dimsCardH = 476;
  drawRoundedRect(ctx, 64, dimsCardY, width - 128, dimsCardH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 25px ${serifStack}`;
  ctx.fillText('八大核心性偏好量化得分', 108, dimsCardY + 54);

  ctx.fillStyle = p.textMuted;
  ctx.font = `500 18px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText(`共 ${report.answeredCount} 题交叉校准`, width - 108, dimsCardY + 54);
  ctx.textAlign = 'left';

  report.dimensions.forEach((dim, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 108 + col * 448;
    const by = dimsCardY + 114 + row * 90;

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 21px ${fontStack}`;
    ctx.fillText(dim.label, bx, by);

    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 20px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${dim.score}分 · ${dim.levelLabel}`, bx + 414, by);
    ctx.textAlign = 'left';

    drawRoundedRect(ctx, bx, by + 16, 414, 13, 6.5);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();

    const barG = ctx.createLinearGradient(bx, 0, bx + 414, 0);
    barG.addColorStop(0, p.accentDeep);
    barG.addColorStop(1, p.accent);
    drawRoundedRect(ctx, bx, by + 16, Math.max(18, (414 * dim.score) / 100), 13, 6.5);
    ctx.fillStyle = barG;
    ctx.fill();
  });

  // 7. Row 3: Left = Romance × Sensuality 2D Quadrant | Right = ALL 6 Sub-Trait Heat Bars
  const row3Y = dimsCardY + dimsCardH + 28;
  const row3H = 492;
  const leftW = 446;
  const rightX = 64 + leftW + 24;
  const rightW = width - 64 - rightX;

  // 7A. Left Card: Romance × Sensuality Quadrant
  drawRoundedRect(ctx, 64, row3Y, leftW, row3H, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 23px ${serifStack}`;
  ctx.fillText('纯爱浪漫 × 感官象限', 96, row3Y + 50);

  ctx.fillStyle = p.accent;
  ctx.font = `600 18px ${fontStack}`;
  ctx.fillText(report.sensualQuadrant.label, 96, row3Y + 84);

  const qx = 114;
  const qy = row3Y + 114;
  const qw = 346;
  const qh = 258;
  drawRoundedRect(ctx, qx, qy, qw, qh, 16);
  ctx.fillStyle = p.innerBg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 214, 223, 0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Mid crosshairs (55% threshold)
  const qMidX = qx + 0.55 * qw;
  const qMidY = qy + 0.45 * qh;
  ctx.save();
  ctx.setLineDash([6, 6]);
  ctx.strokeStyle = 'rgba(245, 214, 223, 0.18)';
  ctx.beginPath();
  ctx.moveTo(qMidX, qy);
  ctx.lineTo(qMidX, qy + qh);
  ctx.moveTo(qx, qMidY);
  ctx.lineTo(qx + qw, qMidY);
  ctx.stroke();
  ctx.restore();

  // Quadrant corner labels
  ctx.font = `600 16px ${fontStack}`;
  ctx.fillStyle = p.textMuted;
  ctx.fillText('感官直觉', qx + 14, qy + 28);
  ctx.textAlign = 'right';
  ctx.fillStyle = p.accentSoft;
  ctx.fillText('灵肉共振', qx + qw - 14, qy + 28);
  ctx.textAlign = 'left';
  ctx.fillStyle = p.textMuted;
  ctx.fillText('克制留白', qx + 14, qy + qh - 14);
  ctx.textAlign = 'right';
  ctx.fillText('纯爱慢热', qx + qw - 14, qy + qh - 14);
  ctx.textAlign = 'left';

  // User dot
  const uDotX = qx + (report.sensualQuadrant.romanceScore / 100) * qw;
  const uDotY = qy + qh - (report.sensualQuadrant.sensualityScore / 100) * qh;
  ctx.beginPath();
  ctx.arc(uDotX, uDotY, 20, 0, Math.PI * 2);
  ctx.fillStyle = p.polygonFill;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(uDotX, uDotY, 9, 0, Math.PI * 2);
  ctx.fillStyle = p.textPrimary;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Axis captions
  ctx.fillStyle = p.textSecondary;
  ctx.font = `500 17px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.fillText(
    `浪漫 ${report.sensualQuadrant.romanceScore}分  ·  感官 ${report.sensualQuadrant.sensualityScore}分`,
    qx + qw / 2,
    qy + qh + 32
  );
  ctx.textAlign = 'left';

  ctx.fillStyle = p.textMuted;
  ctx.font = `400 17px ${fontStack}`;
  wrapText(ctx, report.sensualQuadrant.description, 96, qy + qh + 62, leftW - 64, 26, 2);

  // 7B. Right Card: ALL 6 Sub-Trait Heat Bars
  drawRoundedRect(ctx, rightX, row3Y, rightW, row3H, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 23px ${serifStack}`;
  ctx.fillText('六大亲密细项热力指数', rightX + 34, row3Y + 50);

  report.subTraits.forEach((trait, idx) => {
    const ty = row3Y + 102 + idx * 63;
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 19px ${fontStack}`;
    ctx.fillText(trait.label, rightX + 34, ty);

    ctx.fillStyle = p.accent;
    ctx.font = `700 19px ${fontStack}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${trait.score}%`, rightX + rightW - 34, ty);
    ctx.textAlign = 'left';

    const bw = rightW - 68;
    drawRoundedRect(ctx, rightX + 34, ty + 14, bw, 11, 5.5);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();

    const tg = ctx.createLinearGradient(rightX + 34, 0, rightX + 34 + bw, 0);
    tg.addColorStop(0, p.accentDeep);
    tg.addColorStop(1, p.accentSoft);
    drawRoundedRect(ctx, rightX + 34, ty + 14, Math.max(16, (bw * trait.score) / 100), 11, 5.5);
    ctx.fillStyle = tg;
    ctx.fill();
  });

  // 8. Card 4: Deep Archetype Analysis + Chemistry Tip + Best Match + SSC Guidance
  const deepY = row3Y + row3H + 28;
  const deepH = 468;
  drawRoundedRect(ctx, 64, deepY, width - 128, deepH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText('原型深度画像与亲密密码', 108, deepY + 52);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 22px ${fontStack}`;
  const afterDeep = wrapText(
    ctx,
    report.archetype.deepAnalysis,
    108,
    deepY + 96,
    width - 216,
    34,
    4
  );

  // Inner two-column boxes: Chemistry Switch & Best Match
  const boxY = Math.max(afterDeep + 12, deepY + 236);
  const boxW = (width - 216 - 20) / 2;
  const boxH = 124;

  drawRoundedRect(ctx, 108, boxY, boxW, boxH, 18);
  ctx.fillStyle = p.innerBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 19px ${fontStack}`;
  ctx.fillText('亲密升温开关', 132, boxY + 34);
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 18px ${fontStack}`;
  wrapText(ctx, report.archetype.chemistryTip, 132, boxY + 66, boxW - 44, 27, 2);

  const box2X = 108 + boxW + 20;
  drawRoundedRect(ctx, box2X, boxY, boxW, boxH, 18);
  ctx.fillStyle = p.innerBg;
  ctx.fill();
  ctx.strokeStyle = p.cardBorder;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 19px ${fontStack}`;
  ctx.fillText('高契合搭档原型', box2X + 24, boxY + 34);
  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 19px ${serifStack}`;
  wrapText(ctx, report.archetype.bestMatch, box2X + 24, boxY + 68, boxW - 44, 28, 2);

  // Key SSC Tip Strip at bottom of Card 4
  ctx.fillStyle = p.textMuted;
  ctx.font = `400 18px ${fontStack}`;
  wrapText(
    ctx,
    `私密沟通建议：${report.personalizedAdvice[0]}`,
    108,
    boxY + boxH + 34,
    width - 216,
    27,
    2
  );

  // 9. Editorial Footer Signature
  const dateStr = new Date(report.createdAt).toLocaleDateString('zh-CN');
  ctx.fillStyle = p.textMuted;
  ctx.font = `400 20px ${fontStack}`;
  ctx.fillText(`生成日期 ${dateStr} · 麋鹿性偏好测试（暗夜完整长图报告）`, 64, height - 48);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 20px ${fontStack}`;
  ctx.textAlign = 'right';
  ctx.fillText('安全 · 理智 · 知情同意', width - 64, height - 48);
  ctx.textAlign = 'left';

  return canvas.toDataURL('image/png');
}

export function triggerPngDownload(dataUrl: string, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function dataUrlToPngFile(dataUrl: string, filename: string): Promise<File> {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  return new File([blob], filename, { type: 'image/png' });
}
