import QRCode from 'qrcode';
import {
  FACTOR_LIST,
  type Factor23Report,
  type FactorCode,
  type FactorScoreItem,
} from '../data/factor23Module';
import type { AssessmentReport } from '../types/assessment';

export type SocialPlatform = 'xhs' | 'douyin' | 'x';

export interface P2PFactor23Payload {
  kind: 'factor23';
  nickname: string;
  /** 23 scores (0-25) ordered A -> W */
  scores: number[];
}

export interface P2PMiluPayload {
  kind: 'milu';
  nickname: string;
  deerName: string;
  archetypeTitle: string;
  /** 8 dimension scores (0-100) */
  scores: number[];
}

export type P2PChallengePayload = P2PFactor23Payload | P2PMiluPayload;

export interface Factor23P2PMatch {
  partnerName: string;
  partnerScores: number[];
  compatibility: number;
  title: string;
  summary: string;
  sharedPeaks: { code: FactorCode; name: string; scoreA: number; scoreB: number }[];
  complementarySparks: { label: string; detail: string }[];
}

function toBase64Url(str: string): string {
  return btoa(unescape(encodeURIComponent(str)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = (4 - (padded.length % 4)) % 4;
  return decodeURIComponent(escape(atob(padded + '='.repeat(pad))));
}

/**
 * Encodes a 23-factor report into a super compact URL-safe P2P challenge token (no backend needed!)
 * Each score 0..25 maps to a single char 'a'..'z' (23 chars total!)
 */
export function encodeFactor23P2PToken(report: Factor23Report, nickname: string): string {
  const scoreChars = report.factors
    .map((f) => String.fromCharCode(97 + Math.max(0, Math.min(25, f.score))))
    .join('');
  const cleanName = nickname.trim().slice(0, 12) || '暗夜旅人';
  return `F23.${scoreChars}.${toBase64Url(cleanName)}`;
}

export function encodeMiluP2PToken(report: AssessmentReport, nickname: string): string {
  const compact = report.dimensions.map((d) => Math.round(d.score)).join(',');
  const cleanName = nickname.trim().slice(0, 12) || report.archetype.deerName;
  const meta = JSON.stringify([cleanName, report.archetype.deerName, report.archetype.title, compact]);
  return `M8.${toBase64Url(meta)}`;
}

export function decodeP2PToken(rawInput: string): P2PChallengePayload | null {
  try {
    const trimmed = rawInput.trim();
    // Support pasting either full URL with #p2p= or bare token
    const hashMatch = trimmed.match(/(?:p2p=|#p2p=)([A-Za-z0-9._-]+)/);
    const token = hashMatch ? hashMatch[1] : trimmed;

    if (token.startsWith('F23.')) {
      const parts = token.split('.');
      if (parts.length < 3 || parts[1].length !== 23) return null;
      const scores = Array.from(parts[1]).map((ch) => {
        const v = ch.charCodeAt(0) - 97;
        return v >= 0 && v <= 25 ? v : 0;
      });
      const nickname = fromBase64Url(parts[2]) || '暗夜旅人';
      return { kind: 'factor23', nickname, scores };
    }

    if (token.startsWith('M8.')) {
      const jsonStr = fromBase64Url(token.slice(3));
      const arr = JSON.parse(jsonStr) as [string, string, string, string];
      if (!Array.isArray(arr) || arr.length < 4) return null;
      const scores = arr[3].split(',').map((n) => Math.max(0, Math.min(100, Number(n) || 0)));
      if (scores.length !== 8) return null;
      return {
        kind: 'milu',
        nickname: arr[0] || '暗夜旅人',
        deerName: arr[1] || '暗夜麋鹿',
        archetypeTitle: arr[2] || '亲密原型',
        scores,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export function buildP2PChallengeUrl(token: string): string {
  if (typeof window === 'undefined') return `https://milu.app/#p2p=${token}`;
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}#p2p=${token}`;
}

export function readP2PChallengeFromWindow(): P2PChallengePayload | null {
  if (typeof window === 'undefined') return null;
  const hash = window.location.hash;
  if (!hash || !hash.includes('p2p=')) return null;
  return decodeP2PToken(hash);
}

export function clearP2PHashFromWindow(): void {
  if (typeof window === 'undefined') return;
  if (window.location.hash.includes('p2p=')) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
}

/**
 * Computes rich P2P chemistry between User's 23-factor report and Partner's 23 scores,
 * rewarding BOTH shared aesthetic/openness peaks AND classic Dom↔Sub complementary pairs!
 */
export function computeFactor23P2PMatch(
  myReport: Factor23Report,
  partner: P2PFactor23Payload
): Factor23P2PMatch {
  const myScores = myReport.factors.map((f) => f.score);
  const pScores = partner.scores;

  // Complementary factor pairs (B↔C, G↔H, I↔J, K↔L, T↔U)
  const COMPLEMENT_PAIRS: [number, number, string][] = [
    [6, 7, '臣服 × 征服 磁场对冲'],
    [8, 9, '服从 × 控制 节奏绝配'],
    [10, 11, '受虐 × 虐待 感官张力'],
    [1, 2, '受辱 × 羞辱 推拉反差'],
    [19, 20, '被迫 × 强迫 剧情合拍'],
  ];

  // Similarity indices (A, D, E, F, M, N, O, P, Q, R, S, V, W)
  const SIMILARITY_IDXS = [0, 3, 4, 5, 12, 13, 14, 15, 16, 17, 18, 21, 22];

  let simSum = 0;
  SIMILARITY_IDXS.forEach((i) => {
    const diff = Math.abs(myScores[i] - pScores[i]);
    simSum += 1 - diff / 25;
  });
  const simScore = (simSum / SIMILARITY_IDXS.length) * 100;

  let compBonus = 0;
  const complementarySparks: { label: string; detail: string }[] = [];

  COMPLEMENT_PAIRS.forEach(([idxA, idxB, label]) => {
    const pair1 = Math.min(myScores[idxA], pScores[idxB]);
    const pair2 = Math.min(myScores[idxB], pScores[idxA]);
    const best = Math.max(pair1, pair2);
    if (best >= 13) {
      compBonus += (best / 25) * 9;
      const fA = FACTOR_LIST[idxA];
      const fB = FACTOR_LIST[idxB];
      const detail =
        pair1 >= pair2
          ? `你的「${fA.name} ${myScores[idxA]}」× ${partner.nickname} 的「${fB.name} ${pScores[idxB]}」形成强互补张力`
          : `你的「${fB.name} ${myScores[idxB]}」× ${partner.nickname} 的「${fA.name} ${pScores[idxA]}」形成强互补张力`;
      complementarySparks.push({ label, detail });
    }
  });

  // Shared high-score factors
  const sharedPeaks = FACTOR_LIST.map((meta, i) => ({
    code: meta.code,
    name: meta.name,
    scoreA: myScores[i],
    scoreB: pScores[i],
    minVal: Math.min(myScores[i], pScores[i]),
  }))
    .filter((x) => x.minVal >= 12)
    .sort((a, b) => b.minVal - a.minVal)
    .slice(0, 4)
    .map(({ code, name, scoreA, scoreB }) => ({ code, name, scoreA, scoreB }));

  const compatibility = Math.round(
    Math.max(46, Math.min(99, simScore * 0.78 + compBonus + sharedPeaks.length * 3.5))
  );

  let title = '暗夜同频 · 危险默契';
  let summary = '你们的星芒轮廓不仅拥有高度重叠的审美共振，更在隐秘张力处严丝合缝。';
  if (compatibility >= 90) {
    title = '天选暗夜绝配 · 灵魂锁频';
    summary = '极其罕见的超高同频！你们的峰值偏好与权力互补几乎像同一枚硬币的正反两面。';
  } else if (compatibility >= 78) {
    title = '危险同频 · 一拍即合';
    summary = '你们在氛围审美与核心开关上极度合拍，只需一点微醺催化就能瞬间点燃张力。';
  } else if (compatibility >= 64) {
    title = '反差碰撞 · 越探越上头';
    summary = '你们保留着各自鲜明的反差个性，既有共同心动点，也能给彼此带来意想不到的新鲜感。';
  } else {
    title = '异色星芒 · 奇妙未知';
    summary = '你们来自两片不同的暗夜星域，彼此的差异反而构成了极具探索欲的神秘吸引力。';
  }

  return {
    partnerName: partner.nickname,
    partnerScores: pScores,
    compatibility,
    title,
    summary,
    sharedPeaks,
    complementarySparks: complementarySparks.slice(0, 3),
  };
}

/**
 * Generates platform-native viral copy with comment-bait hooks & high-discovery hashtags
 */
export function buildSocialShareCopy(params: {
  platform: SocialPlatform;
  moduleTitle: string;
  headline: string;
  highlights: string;
  challengeUrl: string;
}): string {
  const { platform, moduleTitle, headline, highlights, challengeUrl } = params;

  if (platform === 'xhs') {
    return [
      `半夜偷偷测完「${moduleTitle}」，结果准到有点脸红… 🍷`,
      '',
      `✨ 我的结果：${headline}`,
      `📌 核心关键词：${highlights}`,
      '',
      '本来以为自己挺克制的，结果星芒雷达图直接把我藏最深的偏好暴露得一干二净……',
      '👇 评论区晒出你的最高分因子，看看有没有和我完全互补的绝配 👀',
      `🔗 点开我的挑战链接测完直接看双人叠加契合度：${challengeUrl}`,
      '',
      '#麋鹿性偏好测试 #23维雷达图 #暗夜心理测试 #情侣必测 #亲密关系 #自我探索',
    ].join('\n');
  }

  if (platform === 'douyin') {
    return [
      `敢不敢来测一下你和我的暗夜契合度？🥀`,
      `我刚测完【${moduleTitle}】：${headline}（${highlights}）`,
      `把你的最高分打在评论区，或者点链接直接测我们的双人叠加雷达 👇`,
      challengeUrl,
      '#麋鹿测试 #23维性偏好雷达图 #情侣默契测试 #心理测试 #微醺',
    ].join('\n');
  }

  // X (Twitter) concise punchy dark-aesthetic post
  return [
    `Just unlocked my Midnight Milu Profile (${moduleTitle}) 🥀`,
    `${headline} | ${highlights}`,
    '',
    `Take the challenge via my P2P link to overlay our radar charts & check our compatibility 👇`,
    challengeUrl,
    '#MiluTest #PersonalityTest #MidnightRadar',
  ].join('\n');
}

export function openTwitterIntent(text: string): void {
  const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}

export async function renderQrToCanvas(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size: number,
  darkColor: string,
  lightColor: string
): Promise<void> {
  try {
    const qrCanvas = document.createElement('canvas');
    await QRCode.toCanvas(qrCanvas, text, {
      width: size,
      margin: 1,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    });
    ctx.drawImage(qrCanvas, x, y, size, size);
  } catch {
    // Graceful silent skip if QR fails
  }
}

export function summarizeTopFactors(factors: FactorScoreItem[]): string {
  return factors
    .slice(0, 3)
    .map((f) => `${f.code}·${f.name} ${f.score}分`)
    .join(' / ');
}
