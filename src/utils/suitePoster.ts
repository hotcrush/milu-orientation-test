import type { BdsmReport } from '../data/bdsmModule';
import type { CoupleMatchReport } from '../data/coupleModule';
import type { Factor23Report } from '../data/factor23Module';
import type { SriReport } from '../data/sriModule';
import type { PosterThemeId } from './exportCard';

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
    glow: 'rgba(212, 69, 110, 0.32)',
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
    glow: 'rgba(217, 155, 108, 0.28)',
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
    glow: 'rgba(181, 91, 145, 0.30)',
    textPrimary: '#F9F6FD',
    textSecondary: '#D8CCE3',
    textMuted: '#978AA6',
  },
};

const FONT_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const FONT_SERIF = '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif';
const NO_BREAK_START = new Set(['。', '，', '、', '！', '？', '；', '：', '）', '》', '”', '%']);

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

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4
): number {
  const chars = Array.from(text);
  let line = '';
  let cy = y;
  let count = 0;
  for (const ch of chars) {
    const test = line + ch;
    if (ctx.measureText(test).width > maxWidth && line.length > 0 && !NO_BREAK_START.has(ch)) {
      count += 1;
      if (count >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, cy);
        return cy + lineHeight;
      }
      ctx.fillText(line, x, cy);
      line = ch;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, cy);
    cy += lineHeight;
  }
  return cy;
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

async function paintBaseCanvas(
  width: number,
  height: number,
  p: Palette,
  suiteSubtitle: string,
  rightBadge: string
): Promise<{ canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D }> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = p.bg;
  ctx.fillRect(0, 0, width, height);

  const heroH = 440;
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
      (heroH - img.height * scale) / 2 - 20,
      img.width * scale,
      img.height * scale
    );
    ctx.restore();

    const vig = ctx.createLinearGradient(0, 0, 0, heroH);
    vig.addColorStop(0, 'rgba(13,9,12,0.42)');
    vig.addColorStop(0.55, 'rgba(13,9,12,0.68)');
    vig.addColorStop(1, p.bg);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, width, heroH);
  }

  const g = ctx.createRadialGradient(860, 360, 40, 860, 360, 620);
  g.addColorStop(0, p.glow);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  // Masthead
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 22px ${FONT_SANS}`;
  ctx.fillText(`暗夜麋鹿 · ${suiteSubtitle}`, 64, 88);

  ctx.font = `600 20px ${FONT_SANS}`;
  const rw = ctx.measureText(rightBadge).width + 42;
  drawRoundedRect(ctx, width - 64 - rw, 56, rw, 42, 21);
  ctx.fillStyle = 'rgba(13,9,12,0.68)';
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = p.accentSoft;
  ctx.fillText(rightBadge, width - 64 - rw + 21, 84);

  return { canvas, ctx };
}

function paintFooter(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  p: Palette,
  createdAt: string,
  moduleName: string
) {
  const dateStr = new Date(createdAt).toLocaleDateString('zh-CN');
  ctx.fillStyle = p.textMuted;
  ctx.font = `400 20px ${FONT_SANS}`;
  ctx.fillText(`生成日期 ${dateStr} · 暗夜麋鹿私密测评馆 · ${moduleName}`, 64, height - 52);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 20px ${FONT_SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('安全 · 理智 · 知情同意', width - 64, height - 52);
  ctx.textAlign = 'left';
}

export async function generateBdsmPosterDataUrl(
  report: BdsmReport,
  theme: PosterThemeId,
  nickname?: string
): Promise<string> {
  const width = 1080;
  const height = 2160;
  const p = PALETTES[theme];
  const badge = nickname?.trim() ? `@${nickname.trim().slice(0, 14)}` : '16 维角色完整榜';
  const { canvas, ctx } = await paintBaseCanvas(width, height, p, 'BDSM 亲密角色谱', badge);

  // Top Role Banner
  const top1 = report.roles[0];
  const pillText = `NO.1 核心主角色 · ${top1.score}%`;
  ctx.font = `600 21px ${FONT_SANS}`;
  const pw = ctx.measureText(pillText).width + 44;
  drawRoundedRect(ctx, 64, 210, pw, 44, 22);
  ctx.fillStyle = p.accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(pillText, 86, 239);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 62px ${FONT_SERIF}`;
  ctx.fillText(top1.name, 64, 326);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 24px ${FONT_SANS}`;
  ctx.fillText(`${top1.english.toUpperCase()}  ·  ${top1.tagline}`, 64, 370);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 24px ${FONT_SANS}`;
  wrapText(ctx, report.summary, 64, 424, width - 128, 38, 3);

  // Top 3 Contrast Role Cards
  const top3Y = 534;
  const cardW = (width - 128 - 32) / 3;
  report.roles.slice(0, 3).forEach((role, idx) => {
    const x = 64 + idx * (cardW + 16);
    drawRoundedRect(ctx, x, top3Y, cardW, 186, 24);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? p.accent : p.border;
    ctx.lineWidth = idx === 0 ? 2.5 : 1.5;
    ctx.stroke();

    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.fillText(`TOP 0${idx + 1}`, x + 24, top3Y + 38);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 42px ${FONT_SANS}`;
    ctx.fillText(`${role.score}%`, x + 24, top3Y + 94);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 23px ${FONT_SERIF}`;
    ctx.fillText(role.name, x + 24, top3Y + 134);

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 16px ${FONT_SANS}`;
    ctx.fillText(role.english, x + 24, top3Y + 162);
  });

  // Full 16 Roles Ranking Card (2 columns × 8 rows)
  const listY = 752;
  const listH = 1260;
  drawRoundedRect(ctx, 64, listY, width - 128, listH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 26px ${FONT_SERIF}`;
  ctx.fillText('全部 16 维亲密角色百分比排行', 108, listY + 58);

  report.roles.forEach((role, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 108 + col * 448;
    const by = listY + 120 + row * 138;

    ctx.fillStyle = idx < 3 ? p.accentSoft : p.textPrimary;
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.fillText(`${String(idx + 1).padStart(2, '0')}  ${role.name}`, bx, by);

    ctx.fillStyle = idx < 3 ? p.accent : p.textSecondary;
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${role.score}%`, bx + 412, by);
    ctx.textAlign = 'left';

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 17px ${FONT_SANS}`;
    ctx.fillText(role.tagline, bx, by + 28);

    drawRoundedRect(ctx, bx, by + 44, 412, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();

    const grad = ctx.createLinearGradient(bx, 0, bx + 412, 0);
    grad.addColorStop(0, p.accentDeep);
    grad.addColorStop(1, p.accent);
    drawRoundedRect(ctx, bx, by + 44, Math.max(18, (412 * role.score) / 100), 14, 7);
    ctx.fillStyle = grad;
    ctx.fill();
  });

  paintFooter(ctx, width, height, p, report.createdAt, 'BDSM 16 维角色谱');
  return canvas.toDataURL('image/png');
}

export async function generateSriPosterDataUrl(
  report: SriReport,
  theme: PosterThemeId,
  nickname?: string
): Promise<string> {
  const width = 1080;
  const height = 1920;
  const p = PALETTES[theme];
  const badge = nickname?.trim() ? `@${nickname.trim().slice(0, 14)}` : 'SRI 24 题评估';
  const { canvas, ctx } = await paintBaseCanvas(width, height, p, '性压抑指数测评 (SRI)', badge);

  // Semicircular Gauge Centerpiece
  const gaugeCardY = 172;
  const gaugeCardH = 540;
  drawRoundedRect(ctx, 64, gaugeCardY, width - 128, gaugeCardH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  const gx = width / 2;
  const gy = gaugeCardY + 266;
  const gr = 170;

  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, 0, false);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.stroke();

  const endAngle = Math.PI + (report.totalIndex / 100) * Math.PI;
  const arcGrad = ctx.createLinearGradient(gx - gr, gy, gx + gr, gy);
  arcGrad.addColorStop(0, p.accentDeep);
  arcGrad.addColorStop(1, p.accent);
  ctx.beginPath();
  ctx.arc(gx, gy, gr, Math.PI, endAngle, false);
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 26;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 84px ${FONT_SANS}`;
  ctx.fillText(`${report.totalIndex}`, gx, gy - 26);

  ctx.fillStyle = p.accentSoft;
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillText('SRI 性压抑综合指数 / 100', gx, gy + 16);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 42px ${FONT_SERIF}`;
  ctx.fillText(report.tierTitle, gx, gaugeCardY + 372);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 23px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  wrapText(ctx, report.summary, 114, gaugeCardY + 426, width - 228, 36, 3);

  // 4 Dimensions Card
  const dimY = 742;
  const dimH = 560;
  drawRoundedRect(ctx, 64, dimY, width - 128, dimH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 25px ${FONT_SERIF}`;
  ctx.fillText('四大压抑成因维度拆解', 108, dimY + 56);

  report.dimensions.forEach((dim, idx) => {
    const ry = dimY + 114 + idx * 108;
    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 22px ${FONT_SANS}`;
    ctx.fillText(dim.label, 108, ry);

    ctx.fillStyle = p.accent;
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${dim.score} 分 · ${dim.level}`, width - 108, ry);
    ctx.textAlign = 'left';

    const bw = width - 216;
    drawRoundedRect(ctx, 108, ry + 16, bw, 14, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();

    const bg = ctx.createLinearGradient(108, 0, 108 + bw, 0);
    bg.addColorStop(0, p.accentDeep);
    bg.addColorStop(1, p.accent);
    drawRoundedRect(ctx, 108, ry + 16, Math.max(18, (bw * dim.score) / 100), 14, 7);
    ctx.fillStyle = bg;
    ctx.fill();

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 18px ${FONT_SANS}`;
    ctx.fillText(dim.description.slice(0, 42) + (dim.description.length > 42 ? '…' : ''), 108, ry + 56);
  });

  // Gentle Unwinding Guidance Card
  const tipY = 1332;
  const tipH = 476;
  drawRoundedRect(ctx, 64, tipY, width - 128, tipH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.font = `600 23px ${FONT_SANS}`;
  ctx.fillText('深度解析与温和松绑建议', 108, tipY + 54);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 22px ${FONT_SANS}`;
  const afterNote = wrapText(ctx, report.deepNote, 108, tipY + 100, width - 216, 35, 3);

  let curY = afterNote + 20;
  report.tips.slice(0, 2).forEach((t, i) => {
    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 20px ${FONT_SANS}`;
    ctx.fillText(`0${i + 1}`, 108, curY);
    ctx.fillStyle = p.textSecondary;
    ctx.font = `400 20px ${FONT_SANS}`;
    curY = wrapText(ctx, t, 152, curY, width - 260, 32, 2) + 18;
  });

  paintFooter(ctx, width, height, p, report.createdAt, '性压抑指数 SRI');
  return canvas.toDataURL('image/png');
}

export async function generateCouplePosterDataUrl(
  report: CoupleMatchReport,
  theme: PosterThemeId
): Promise<string> {
  const width = 1080;
  const height = 2040;
  const p = PALETTES[theme];
  const { canvas, ctx } = await paintBaseCanvas(
    width,
    height,
    p,
    '双人暗夜契合匹配',
    `${report.nameA} × ${report.nameB}`
  );

  // Big Compatibility Hero
  ctx.textAlign = 'center';
  ctx.fillStyle = p.accentSoft;
  ctx.font = `600 24px ${FONT_SERIF}`;
  ctx.fillText(`${report.nameA}  ×  ${report.nameB}`, width / 2, 224);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 112px ${FONT_SANS}`;
  ctx.fillText(`${report.compatibilityScore}%`, width / 2, 344);

  ctx.fillStyle = p.accent;
  ctx.font = `700 40px ${FONT_SERIF}`;
  ctx.fillText(report.tierTitle, width / 2, 408);

  ctx.textAlign = 'left';
  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 24px ${FONT_SANS}`;
  wrapText(ctx, report.tierSummary, 88, 464, width - 176, 38, 2);

  // Category Breakdown Card
  const catY = 568;
  const catH = 310;
  drawRoundedRect(ctx, 64, catY, width - 128, catH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 24px ${FONT_SERIF}`;
  ctx.fillText('五大场景双人共鸣分布', 108, catY + 52);

  report.categoryMatches.forEach((cm, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = 108 + col * 448;
    const by = catY + 106 + row * 68;
    const pct = Math.round((cm.count / cm.total) * 100);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `600 20px ${FONT_SANS}`;
    ctx.fillText(cm.label, bx, by);

    ctx.fillStyle = p.accentSoft;
    ctx.font = `600 19px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${cm.count}/${cm.total} 项共鸣`, bx + 410, by);
    ctx.textAlign = 'left';

    drawRoundedRect(ctx, bx, by + 14, 410, 12, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
    drawRoundedRect(ctx, bx, by + 14, Math.max(12, (410 * pct) / 100), 12, 6);
    ctx.fillStyle = p.accent;
    ctx.fill();
  });

  // Mutual Yes + Explore Checklist Card
  const listY = 908;
  const listH = 1008;
  drawRoundedRect(ctx, 64, listY, width - 128, listH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.accent;
  ctx.font = `700 25px ${FONT_SERIF}`;
  ctx.fillText(`双向奔赴愿望（双方渴望 · 共 ${report.mutualYes.length} 项）`, 108, listY + 58);

  const yesItems = report.mutualYes.slice(0, 8);
  let yCursor = listY + 104;
  if (yesItems.length === 0) {
    ctx.fillStyle = p.textMuted;
    ctx.font = `400 21px ${FONT_SANS}`;
    ctx.fillText('双方暂无同时选“渴望”的项目，可先从下方探索清单温和开启。', 108, yCursor + 20);
    yCursor += 72;
  } else {
    yesItems.forEach((item, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const ix = 108 + col * 448;
      const iy = yCursor + row * 72;
      drawRoundedRect(ctx, ix, iy, 420, 56, 16);
      ctx.fillStyle = p.innerBg;
      ctx.fill();
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = p.textPrimary;
      ctx.font = `600 20px ${FONT_SANS}`;
      ctx.fillText(`♥  ${item.title}`, ix + 20, iy + 36);
    });
    yCursor += Math.ceil(yesItems.length / 2) * 72 + 26;
  }

  ctx.fillStyle = p.accentSoft;
  ctx.font = `700 24px ${FONT_SERIF}`;
  ctx.fillText(`心动可解锁探索（共 ${report.mutualExplore.length} 项）`, 108, yCursor + 24);
  yCursor += 60;

  const exploreItems = report.mutualExplore.slice(0, 8);
  exploreItems.forEach((item, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const ix = 108 + col * 448;
    const iy = yCursor + row * 68;
    drawRoundedRect(ctx, ix, iy, 420, 52, 15);
    ctx.fillStyle = p.innerBg;
    ctx.fill();
    ctx.strokeStyle = p.border;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = p.textSecondary;
    ctx.font = `500 19px ${FONT_SANS}`;
    ctx.fillText(`✦  ${item.title}`, ix + 20, iy + 33);
  });

  ctx.fillStyle = p.textMuted;
  ctx.font = `400 18px ${FONT_SANS}`;
  ctx.fillText(
    `隐私保护：双方中任意一方选择“暂不考虑”的 ${report.hiddenNoCount} 个项目已彻底隐藏不展示`,
    108,
    listY + listH - 36
  );

  paintFooter(ctx, width, height, p, report.createdAt, '双人暗夜愿望匹配');
  return canvas.toDataURL('image/png');
}

export async function generateFactor23PosterDataUrl(
  report: Factor23Report,
  theme: PosterThemeId,
  nickname?: string
): Promise<string> {
  const width = 1080;
  const height = 2820;
  const p = PALETTES[theme];
  const badge = nickname?.trim()
    ? `@${nickname.trim().slice(0, 14)}`
    : `A–W 23维 · ${report.totalCount}题`;
  const { canvas, ctx } = await paintBaseCanvas(width, height, p, 'A–W 23维性偏好分析', badge);

  // Header Headline
  const top1 = report.topFactors[0];
  const topPill = `峰值因子 ${top1.code}·${top1.name}（${top1.score}/25）`;
  ctx.font = `600 22px ${FONT_SANS}`;
  const tpW = ctx.measureText(topPill).width + 48;
  drawRoundedRect(ctx, 64, 152, tpW, 46, 23);
  ctx.fillStyle = p.accent;
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(topPill, 88, 182);

  ctx.fillStyle = p.textPrimary;
  ctx.font = `700 48px ${FONT_SERIF}`;
  ctx.fillText('数据化分析 · 23 维星芒图谱', 64, 260);

  ctx.fillStyle = p.textSecondary;
  ctx.font = `400 23px ${FONT_SANS}`;
  wrapText(ctx, report.overview, 64, 308, width - 128, 36, 3);

  // Card 1: 23-Axis Starburst Radar Chart
  const radarCardY = 434;
  const radarCardH = 820;
  drawRoundedRect(ctx, 64, radarCardY, width - 128, radarCardH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  const cx = width / 2;
  const cy = radarCardY + 414;
  const maxR = 276;
  const labelR = 334;
  const total = report.factors.length;

  const ptAt = (idx: number, r: number) => {
    const rad = ((-90 - (idx * 360) / total) * Math.PI) / 180;
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
  };

  [5, 10, 15, 20, 25].forEach((ring) => {
    const r = (ring / 25) * maxR;
    ctx.beginPath();
    report.factors.forEach((_, idx) => {
      const pt = ptAt(idx, r);
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.closePath();
    ctx.strokeStyle = 'rgba(245,214,223,0.16)';
    ctx.lineWidth = ring === 25 ? 2 : 1.1;
    ctx.stroke();
  });

  report.factors.forEach((_, idx) => {
    const edge = ptAt(idx, maxR);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(edge.x, edge.y);
    ctx.strokeStyle = 'rgba(245,214,223,0.13)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  });

  // Starburst Polygon
  ctx.beginPath();
  report.factors.forEach((f, idx) => {
    const r = (Math.max(f.score, 1.2) / 25) * maxR;
    const pt = ptAt(idx, r);
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.closePath();
  ctx.fillStyle = p.glow;
  ctx.fill();
  ctx.strokeStyle = p.accent;
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Vertices & Labels with Peak Gold Pill
  report.factors.forEach((f, idx) => {
    const r = (Math.max(f.score, 1.2) / 25) * maxR;
    const pt = ptAt(idx, r);
    const isPeak = report.maxScore > 0 && f.score === report.maxScore;

    ctx.beginPath();
    ctx.arc(pt.x, pt.y, isPeak ? 7 : 4.2, 0, Math.PI * 2);
    ctx.fillStyle = isPeak ? '#FDE6C4' : p.accentSoft;
    ctx.fill();

    const lp = ptAt(idx, labelR);
    ctx.font = `${isPeak ? 700 : 500} 22px ${FONT_SANS}`;
    if (isPeak) {
      const pw = ctx.measureText(f.name).width + 24;
      drawRoundedRect(ctx, lp.x - pw / 2, lp.y - 20, pw, 36, 9);
      ctx.fillStyle = '#FDE6C4';
      ctx.fill();
      ctx.fillStyle = '#1B110C';
    } else {
      ctx.fillStyle = p.textPrimary;
    }
    ctx.textAlign = 'center';
    ctx.fillText(f.name, lp.x, lp.y + 6);
  });
  ctx.textAlign = 'left';

  // Top 3 Summary Row
  const top3Y = radarCardY + radarCardH + 26;
  const boxW = (width - 128 - 32) / 3;
  report.topFactors.slice(0, 3).forEach((tf, idx) => {
    const bx = 64 + idx * (boxW + 16);
    drawRoundedRect(ctx, bx, top3Y, boxW, 146, 24);
    ctx.fillStyle = p.cardBg;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#FDE6C4' : p.border;
    ctx.lineWidth = idx === 0 ? 2.2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = idx === 0 ? '#FDE6C4' : p.accentSoft;
    ctx.font = `600 18px ${FONT_SANS}`;
    ctx.fillText(`TOP 0${idx + 1} · 维度 ${tf.code}`, bx + 24, top3Y + 38);

    ctx.fillStyle = p.textPrimary;
    ctx.font = `700 34px ${FONT_SERIF}`;
    ctx.fillText(tf.name, bx + 24, top3Y + 86);

    ctx.fillStyle = p.accent;
    ctx.font = `700 34px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${tf.score}`, bx + boxW - 24, top3Y + 86);
    ctx.textAlign = 'left';

    ctx.fillStyle = p.textMuted;
    ctx.font = `400 17px ${FONT_SANS}`;
    ctx.fillText(`${tf.category} · 强度${tf.level}`, bx + 24, top3Y + 122);
  });

  // Card 2: Complete A-W 23-Factor Table (2 Columns × 12 Rows)
  const tblY = top3Y + 174;
  const tblH = 1236;
  drawRoundedRect(ctx, 64, tblY, width - 128, tblH, 32);
  ctx.fillStyle = p.cardBg;
  ctx.fill();
  ctx.strokeStyle = p.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = p.textPrimary;
  ctx.font = `600 25px ${FONT_SERIF}`;
  ctx.fillText('A–W 完整 23 维因子得分总表（满分 25）', 108, tblY + 56);

  // Split 23 items into Left 12 (A-L) & Right 11 (M-W)
  const colW = 426;
  report.factors.forEach((f, idx) => {
    const isRight = idx >= 12;
    const row = isRight ? idx - 12 : idx;
    const rx = isRight ? 108 + colW + 32 : 108;
    const ry = tblY + 96 + row * 92;
    const isPeak = report.maxScore > 0 && f.score === report.maxScore;

    drawRoundedRect(ctx, rx, ry, colW, 76, 16);
    ctx.fillStyle = isPeak ? 'rgba(253, 230, 196, 0.14)' : p.innerBg;
    ctx.fill();
    if (isPeak) {
      ctx.strokeStyle = '#FDE6C4';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    ctx.fillStyle = p.accent;
    ctx.font = `700 21px ${FONT_SANS}`;
    ctx.fillText(f.code, rx + 20, ry + 34);

    if (isPeak) {
      const nw = ctx.measureText(f.name).width + 20;
      drawRoundedRect(ctx, rx + 56, ry + 11, nw, 32, 8);
      ctx.fillStyle = '#FDE6C4';
      ctx.fill();
      ctx.fillStyle = '#1B110C';
      ctx.font = `700 21px ${FONT_SANS}`;
      ctx.fillText(f.name, rx + 66, ry + 34);
    } else {
      ctx.fillStyle = p.textPrimary;
      ctx.font = `600 21px ${FONT_SANS}`;
      ctx.fillText(f.name, rx + 58, ry + 34);
    }

    ctx.fillStyle = isPeak ? '#FDE6C4' : p.accentSoft;
    ctx.font = `700 22px ${FONT_SANS}`;
    ctx.textAlign = 'right';
    ctx.fillText(`${f.score} 分`, rx + colW - 20, ry + 34);
    ctx.textAlign = 'left';

    const bw = colW - 40;
    drawRoundedRect(ctx, rx + 20, ry + 52, bw, 10, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fill();
    drawRoundedRect(ctx, rx + 20, ry + 52, Math.max(12, (bw * f.score) / 25), 10, 5);
    ctx.fillStyle = isPeak ? '#FDE6C4' : p.accent;
    ctx.fill();
  });

  paintFooter(ctx, width, height, p, report.createdAt, 'A–W 23维69题完整版');
  return canvas.toDataURL('image/png');
}
