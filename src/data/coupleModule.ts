export type CoupleChoice = 'yes' | 'maybe' | 'no';

export type CoupleCategory =
  | 'atmosphere'
  | 'tease'
  | 'power'
  | 'roleplay'
  | 'aftercare';

export interface CoupleItem {
  id: string;
  order: number;
  category: CoupleCategory;
  title: string;
  detail: string;
}

export interface CoupleMatchReport {
  id: string;
  createdAt: string;
  nameA: string;
  nameB: string;
  compatibilityScore: number; // 0 - 100
  tierTitle: string;
  tierSummary: string;
  mutualYes: CoupleItem[];
  mutualExplore: CoupleItem[];
  hiddenNoCount: number;
  categoryMatches: { category: CoupleCategory; label: string; count: number; total: number }[];
}

export const COUPLE_CATEGORY_LABEL: Record<CoupleCategory, string> = {
  atmosphere: '微醺氛围与前戏',
  tease: '眼神言语与挑逗',
  power: '主导臣服与张力',
  roleplay: '角色情境与新奇感',
  aftercare: '深度温存与仪式感',
};

export const COUPLE_ITEMS: CoupleItem[] = [
  // Atmosphere (6)
  { id: 'c01', order: 1, category: 'atmosphere', title: '微暗暖光与香氛铺垫', detail: '点起木质或玫瑰调香薰，拉上窗帘营造缓慢升温的微醺氛围' },
  { id: 'c02', order: 2, category: 'atmosphere', title: '微醺小酌后的靠近', detail: '睡前共饮一小杯红酒或特调鸡尾酒，借着微醺自然卸下防备' },
  { id: 'c03', order: 3, category: 'atmosphere', title: '拉长 20 分钟以上慢前戏', detail: '不急着直奔主题，只用吻、指尖与体温把心跳一点点推高' },
  { id: 'c04', order: 4, category: 'atmosphere', title: '香氛精油全身按摩', detail: '伴随舒缓音乐，轮流为彼此做带有暧昧停留的温热精油推拿' },
  { id: 'c05', order: 5, category: 'atmosphere', title: '一起沐浴与氤氲雾气', detail: '在温热水雾中贴近相拥，享受肌肤相贴的松弛与挑逗' },
  { id: 'c06', order: 6, category: 'atmosphere', title: '专属暗夜歌单伴奏', detail: '挑选节奏慵懒性感的 R&B / Jazz 作为整晚亲密背景音' },

  // Tease (6)
  { id: 'c07', order: 7, category: 'tease', title: '贴近耳畔的大胆情话', detail: '在耳边用低沉气声直白说出此刻对对方的渴望与赞美' },
  { id: 'c08', order: 8, category: 'tease', title: '沉默的 60 秒深情对视', detail: '彼此距离极近、不说话只直视双眸，直到一方忍不住先吻上去' },
  { id: 'c09', order: 9, category: 'tease', title: '白天的隐秘挑逗消息', detail: '白天各自忙碌时互发几句克制又让人浮想联翩的私密预告' },
  { id: 'c10', order: 10, category: 'tease', title: '故意停顿的延迟满足', detail: '在呼吸最急促的临界点故意放慢节奏，享受欲罢不能的推拉' },
  { id: 'c11', order: 11, category: 'tease', title: '镜子前的视觉共赏', detail: '在昏暗柔光下借由镜面看见彼此贴近、失神与交融的画面' },
  { id: 'c12', order: 12, category: 'tease', title: '轻咬耳垂或颈侧留痕', detail: '在隐秘位置留下带着占有欲的轻吻或短暂温柔印记' },

  // Power (6)
  { id: 'c13', order: 13, category: 'power', title: '今晚全权交由一方主导', detail: '明确约定一方掌控整晚节奏与指令，另一方彻底放松顺从' },
  { id: 'c14', order: 14, category: 'power', title: '丝巾轻遮双眼（感官放大）', detail: '温和蒙住视线，让听觉、呼吸与每一次触碰都被无限放大' },
  { id: 'c15', order: 15, category: 'power', title: '手腕轻柔束缚体验', detail: '使用柔软丝带或领带轻绑手腕，在绝对安全下体验微失控张力' },
  { id: 'c16', order: 16, category: 'power', title: '攻守角色半途逆转', detail: '前半程乖顺配合，气氛最浓时突然反客为主接管控制权' },
  { id: 'c17', order: 17, category: 'power', title: '轻度口令与宠溺管束', detail: '在安全词保护下，融入“乖乖闭眼”“不许动”等充满张力的轻指令' },
  { id: 'c18', order: 18, category: 'power', title: '冰火温差感官游戏', detail: '用微凉冰块或温热气息交替轻触锁骨与腰侧，制造战栗反差' },

  // Roleplay (6)
  { id: 'c19', order: 19, category: 'roleplay', title: '陌生人微醺邂逅剧情', detail: '假装素不相识，在酒吧或酒店走廊重新搭讪、试探并带回房间' },
  { id: 'c20', order: 20, category: 'roleplay', title: '换个陌生城市的精品酒店', detail: '脱离日常卧室惯性，在落地窗夜景与陌生床品中重新点燃新鲜感' },
  { id: 'c21', order: 21, category: 'roleplay', title: '专属私密穿搭惊喜', detail: '提前为彼此挑选一套平时绝不会穿出门的丝绸或反差感睡衣' },
  { id: 'c22', order: 22, category: 'roleplay', title: '轻剧情身份反差扮演', detail: '尝试禁欲高冷与大胆炽热的身份设定，进入一场短剧般的私密互动' },
  { id: 'c23', order: 23, category: 'roleplay', title: '探索精致感官助兴小物', detail: '共同挑选并尝试高颜值的羽毛拂尘、温感润滑或震动感官小物' },
  { id: 'c24', order: 24, category: 'roleplay', title: '深夜坦白一个未说过的幻想', detail: '关灯相拥时，轮流毫无评判地分享一个从未告诉过别人的私密幻想' },

  // Aftercare (6)
  { id: 'c25', order: 25, category: 'aftercare', title: '事后 15 分钟安静紧拥', detail: '激情褪去后不看手机，只是听着彼此慢慢平复的心跳相拥发呆' },
  { id: 'c26', order: 26, category: 'aftercare', title: '温柔擦拭与递上温水', detail: '结束后细致照顾对方身体舒适度，把偏爱落实在温柔细节里' },
  { id: 'c27', order: 27, category: 'aftercare', title: '事后复盘“最心动的瞬间”', detail: '轻声告诉对方今晚哪一个动作、眼神或一句话最让自己沦陷' },
  { id: 'c28', order: 28, category: 'aftercare', title: '清晨半梦半醒的懒散缠绵', detail: '晨光透进窗帘时，在带着余温的被窝里交换慵懒缓慢的早安吻' },
  { id: 'c29', order: 29, category: 'aftercare', title: '共同约定专属“安全词”', detail: '认真定下红黄绿信号词，让未来的每一次亲密探索都毫无后顾之忧' },
  { id: 'c30', order: 30, category: 'aftercare', title: '立下两个人的暗夜秘密约定', detail: '每月挑一个专属夜晚关掉工作通知，只属于彼此的微醺约会夜' },
];

const CHOICE_TO_DIGIT: Record<CoupleChoice, string> = {
  no: '0',
  maybe: '1',
  yes: '2',
};

const DIGIT_TO_CHOICE: Record<string, CoupleChoice> = {
  '0': 'no',
  '1': 'maybe',
  '2': 'yes',
};

/**
 * Encodes 30 choices + optional nickname into a compact, privacy-friendly passcode
 * Format: MILU2-<base36-pack>-<uriSafeName>
 * Users cannot read raw answers at a glance when pasting to their partner.
 */
export function encodeCouplePasscode(
  answers: Record<string, CoupleChoice>,
  nickname: string
): string {
  const digits = COUPLE_ITEMS.map((item) => CHOICE_TO_DIGIT[answers[item.id] ?? 'no']).join('');
  // Pack 30 base-3 digits in 3 chunks of 10 digits (3^10 = 59049 < 36^4)
  const chunks: string[] = [];
  for (let i = 0; i < 30; i += 10) {
    const val = parseInt(digits.slice(i, i + 10), 3);
    chunks.push(val.toString(36).padStart(4, '0').toUpperCase());
  }
  const cleanName = nickname.trim().slice(0, 10) || '暗夜旅人';
  const encodedName = btoa(unescape(encodeURIComponent(cleanName)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `MILU-${chunks.join('')}-${encodedName}`;
}

export function decodeCouplePasscode(
  code: string
): { answers: Record<string, CoupleChoice>; nickname: string } | null {
  try {
    const trimmed = code.trim();
    const match = trimmed.match(/MILU-([0-9A-Za-z]{12})-([0-9A-Za-z_-]+)/);
    if (!match) return null;
    const packed = match[1].toLowerCase();
    const rawName = match[2];

    let base3Str = '';
    for (let i = 0; i < 12; i += 4) {
      const num = parseInt(packed.slice(i, i + 4), 36);
      if (Number.isNaN(num) || num < 0 || num >= 59049) return null;
      base3Str += num.toString(3).padStart(10, '0');
    }

    const answers: Record<string, CoupleChoice> = {};
    COUPLE_ITEMS.forEach((item, idx) => {
      const d = base3Str[idx];
      answers[item.id] = DIGIT_TO_CHOICE[d] ?? 'no';
    });

    const padded = rawName.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const nickname = decodeURIComponent(escape(atob(padded + '='.repeat(padLen))));

    return { answers, nickname: nickname || 'TA' };
  } catch {
    return null;
  }
}

export function computeCoupleMatch(params: {
  nameA: string;
  answersA: Record<string, CoupleChoice>;
  nameB: string;
  answersB: Record<string, CoupleChoice>;
}): CoupleMatchReport {
  const { nameA, answersA, nameB, answersB } = params;
  const mutualYes: CoupleItem[] = [];
  const mutualExplore: CoupleItem[] = [];
  let hiddenNoCount = 0;
  let openPool = 0;

  const categories: CoupleCategory[] = [
    'atmosphere',
    'tease',
    'power',
    'roleplay',
    'aftercare',
  ];
  const catCounts: Record<CoupleCategory, number> = {
    atmosphere: 0,
    tease: 0,
    power: 0,
    roleplay: 0,
    aftercare: 0,
  };

  for (const item of COUPLE_ITEMS) {
    const a = answersA[item.id] ?? 'no';
    const b = answersB[item.id] ?? 'no';

    if (a !== 'no' || b !== 'no') {
      openPool += 1;
    }

    if (a === 'yes' && b === 'yes') {
      mutualYes.push(item);
      catCounts[item.category] += 1;
    } else if (a !== 'no' && b !== 'no') {
      mutualExplore.push(item);
      catCounts[item.category] += 1;
    } else {
      hiddenNoCount += 1;
    }
  }

  const matchedWeight = mutualYes.length * 1.0 + mutualExplore.length * 0.72;
  const hasAnyMatch = mutualYes.length > 0 || mutualExplore.length > 0;
  const denom = Math.max(openPool, 10);
  const rawPct = hasAnyMatch
    ? Math.round(Math.min(99, Math.max(20, (matchedWeight / denom) * 100 + 16)))
    : 0;

  let tierTitle = '灵魂共振 · 危险默契';
  let tierSummary = '你们在暗夜频率上惊人同频——许多未曾说出口的隐秘心动，原来对方也在悄悄期待。';

  if (!hasAnyMatch) {
    tierTitle = '暂未重合 · 边界鲜明';
    tierSummary = '本次 30 项清单中暂未出现双方共同勾选的交集，单方拒绝项已为你彻底保密；不妨聊聊清单之外的专属喜好。';
  } else if (rawPct >= 86) {
    tierTitle = '天作之合 · 炽烈同频';
    tierSummary = '极高的双向默契度！无论氛围铺垫还是心跳张力，你们都拥有天然同步的亲密磁场。';
  } else if (rawPct >= 70) {
    tierTitle = '灵魂共振 · 暗夜默契';
    tierSummary = '你们拥有丰沛的共同心动清单，既有立刻可以兑现的默契，也藏着值得慢慢解锁的惊喜。';
  } else if (rawPct >= 52) {
    tierTitle = '互补拉扯 · 渐入佳境';
    tierSummary = '你们在核心氛围上颇为合拍，部分探索项保有各自节奏——从共同点亮的清单起步会非常迷人。';
  } else {
    tierTitle = '温柔探索 · 慢燃磨合';
    tierSummary = '你们各自的边界清晰而独特，尊重彼此的保留区，优先围绕共同勾选的舒适项慢慢升温吧。';
  }

  const categoryMatches = categories.map((cat) => ({
    category: cat,
    label: COUPLE_CATEGORY_LABEL[cat],
    count: catCounts[cat],
    total: COUPLE_ITEMS.filter((i) => i.category === cat).length,
  }));

  return {
    id: `couple-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    nameA: nameA.trim() || '我',
    nameB: nameB.trim() || 'TA',
    compatibilityScore: rawPct,
    tierTitle,
    tierSummary,
    mutualYes,
    mutualExplore,
    hiddenNoCount,
    categoryMatches,
  };
}
