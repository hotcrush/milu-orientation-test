import type { LikertValue } from '../types/assessment';

export type BdsmRoleId =
  | 'dominant'
  | 'submissive'
  | 'switch'
  | 'brat'
  | 'brat_tamer'
  | 'primal_hunter'
  | 'primal_prey'
  | 'rigger'
  | 'rope_bunny'
  | 'caregiver'
  | 'sensualist'
  | 'experimentalist'
  | 'vanilla'
  | 'teaser'
  | 'voyeur'
  | 'non_monogamist';

export interface BdsmRoleMeta {
  id: BdsmRoleId;
  name: string;
  english: string;
  tagline: string;
  description: string;
}

export interface BdsmQuestion {
  id: string;
  order: number;
  tag: string;
  text: string;
  /** Positive or negative weights mapped to BDSM role traits */
  weights: Partial<Record<BdsmRoleId, number>>;
}

export interface BdsmRoleScore {
  id: BdsmRoleId;
  name: string;
  english: string;
  score: number; // 0 - 100
  tagline: string;
  description: string;
}

export interface BdsmReport {
  id: string;
  createdAt: string;
  answeredCount: number;
  totalCount: number;
  roles: BdsmRoleScore[]; // Sorted descending
  topRole: BdsmRoleScore;
  summary: string;
  answers: Record<string, LikertValue>;
}

export const BDSM_ROLES: Record<BdsmRoleId, BdsmRoleMeta> = {
  dominant: {
    id: 'dominant',
    name: '主导掌控者',
    english: 'Dominant',
    tagline: '沉稳引领 · 掌握呼吸与节奏',
    description: '享受在双方知情同意下主宰亲密节奏与指令方向，看到伴侣因自己的笃定而卸下心防会带来强烈愉悦。',
  },
  submissive: {
    id: 'submissive',
    name: '柔情臣服者',
    english: 'Submissive',
    tagline: '交出防备 · 在信任中深层放松',
    description: '渴望在值得托付的人面前放下日常控制欲，通过顺从引导与被妥帖安排获得极致的松弛与归属感。',
  },
  switch: {
    id: 'switch',
    name: '自由切换者',
    english: 'Switch',
    tagline: '可攻可守 · 随氛围灵动流转',
    description: '既能驾驭主导者的气场，也能享受臣服者的沉浸，最迷恋与不同气质伴侣碰撞出的反差角色切换。',
  },
  brat: {
    id: 'brat',
    name: '傲娇挑衅型',
    english: 'Brat',
    tagline: '嘴硬心软 · 偏爱故意试探底线',
    description: '喜欢带着俏皮与微叛逆感故意唱反调、制造推拉，内心暗暗期待伴侣用更笃定霸道的方式“治服”自己。',
  },
  brat_tamer: {
    id: 'brat_tamer',
    name: '傲娇驯服者',
    english: 'Brat Tamer',
    tagline: '微笑兜底 · 专治不服与口是心非',
    description: '对伴侣的小叛逆与挑衅格外有耐心且充满兴致，享受一步步拆穿对方嘴硬、令其乖顺软化的成就感。',
  },
  primal_hunter: {
    id: 'primal_hunter',
    name: '野性狩猎者',
    english: 'Primal Hunter',
    tagline: '直觉追逐 · 迷恋原始力量张力',
    description: '比起精细繁琐的规则，更着迷于本能驱使的追逐感、力量拉扯、低喘与不加掩饰的原始占有欲。',
  },
  primal_prey: {
    id: 'primal_prey',
    name: '野性被逐者',
    english: 'Primal Prey',
    tagline: '心跳逃逸 · 享受被锁定与捕获',
    description: '会被充满野性气息的专注凝视与追逐张力迅速点燃，享受微弱挣扎后被稳稳捕获的肾上腺素飙升感。',
  },
  rigger: {
    id: 'rigger',
    name: '束缚掌控者',
    english: 'Rigger',
    tagline: '丝带美学 · 慢节奏精细掌控',
    description: '对丝带、领带或绳艺的视觉与触觉美感着迷，享受亲手限制伴侣行动、缓慢欣赏对方反应的仪式感。',
  },
  rope_bunny: {
    id: 'rope_bunny',
    name: '束缚沉浸者',
    english: 'Rope Bunny',
    tagline: '微失控美感 · 感官集中放大',
    description: '当手腕被轻柔束缚或视线被遮挡时，身体反倒会进入奇异的宁静与高敏状态，每一寸触碰都被成倍放大。',
  },
  caregiver: {
    id: 'caregiver',
    name: '温柔守护型',
    english: 'Caregiver',
    tagline: '宠溺管束 · 强势之外满溢偏爱',
    description: '在亲密关系中充满保护欲与照顾欲，喜欢温柔管束、细心安抚，把伴侣捧在手心给予绝对安全感。',
  },
  sensualist: {
    id: 'sensualist',
    name: '感官享乐派',
    english: 'Sensualist',
    tagline: '声控触控 · 沉醉细腻感官潮汐',
    description: '对香氛、暖光、低语、轻抚、冷热温差与绵长前戏有着极高敏锐度，将亲密视为一场精致的感官艺术。',
  },
  experimentalist: {
    id: 'experimentalist',
    name: '情趣探索家',
    english: 'Experimentalist',
    tagline: '好奇无界 · 拒绝枯燥常规剧本',
    description: '对新奇玩法、角色扮演、反差场景与未知感官体验抱有强烈好奇，乐于和伴侣共同解锁私密愿望清单。',
  },
  vanilla: {
    id: 'vanilla',
    name: '纯爱温和派',
    english: 'Vanilla',
    tagline: '深情柔和 · 偏爱无压纯粹亲密',
    description: '最打动你的是平等、温暖、充满爱意与尊重的自然亲近，不需要强烈权力差或复杂刺激即可圆满。',
  },
  teaser: {
    id: 'teaser',
    name: '言语挑逗大师',
    english: 'Verbal Teaser',
    tagline: '声线致命 · 擅长言语推拉与延迟',
    description: '深谙语言与眼神的撩拨艺术，几句贴近耳畔的直白情话或故意停顿的挑逗，就能轻易让气氛彻底沸腾。',
  },
  voyeur: {
    id: 'voyeur',
    name: '视觉氛围沉迷',
    english: 'Voyeur / Aesthetic',
    tagline: '镜面光影 · 极度看重视觉张力',
    description: '视觉与光影构图对你有着极强催化作用，迷恋伴侣情动时的微表情、镜中倒影以及充满电影感的氛围。',
  },
  non_monogamist: {
    id: 'non_monogamist',
    name: '多元开放视野',
    english: 'Open-Minded',
    tagline: '思想辽阔 · 对多元亲密保持开放',
    description: '在观念上高度开放包容，不局限于传统单一关系范式，乐于以坦诚与清醒的态度探讨多元亲密边界。',
  },
};

export const BDSM_QUESTIONS: BdsmQuestion[] = [
  {
    id: 'b01',
    order: 1,
    tag: '主导气场',
    text: '在亲密互动中，由我发号施令、决定下一步节奏和姿势，会让我感到格外兴奋与笃定。',
    weights: { dominant: 2, vanilla: -1 },
  },
  {
    id: 'b02',
    order: 2,
    tag: '卸甲臣服',
    text: '面对完全信任的伴侣，乖乖听从对方指令、放弃思考并全权交给对方安排，让我极其放松和沉溺。',
    weights: { submissive: 2, vanilla: -1 },
  },
  {
    id: 'b03',
    order: 3,
    tag: '傲娇推拉',
    text: '在亲密前我偶尔喜欢故意嘴硬、挑衅或小小唱反调，暗暗期待对方用更强势的方式来“管教”我。',
    weights: { brat: 2, submissive: 0.7 },
  },
  {
    id: 'b04',
    order: 4,
    tag: '专治不服',
    text: '伴侣越是表面倔强、嘴硬挑衅，我越想笑着一步步拆穿对方的防线，看对方在我手里彻底服软。',
    weights: { brat_tamer: 2, dominant: 0.8 },
  },
  {
    id: 'b05',
    order: 5,
    tag: '感官细节',
    text: '香氛、微暗灯光、手指划过背脊的战栗感与贴近耳廓的温热呼吸，对我来说比直白动作更有魔力。',
    weights: { sensualist: 2, vanilla: 0.4 },
  },
  {
    id: 'b06',
    order: 6,
    tag: '原始狩猎',
    text: '相比按部就班的礼貌温柔，我更容易被带有野性力量感、轻微啃咬或本能追逐的亲密张力点燃。',
    weights: { primal_hunter: 1.8, dominant: 0.6 },
  },
  {
    id: 'b07',
    order: 7,
    tag: '心跳被捕',
    text: '被伴侣充满占有欲的眼神死死锁定、在微弱拉扯后被稳稳按进怀里，会让我瞬间心跳失速。',
    weights: { primal_prey: 1.8, submissive: 0.7 },
  },
  {
    id: 'b08',
    order: 8,
    tag: '束缚掌控',
    text: '用丝带、领带或软绳轻柔束缚伴侣的双手，看着对方无法抗拒却又满眼信任的样子，非常有美感。',
    weights: { rigger: 2, dominant: 0.7 },
  },
  {
    id: 'b09',
    order: 9,
    tag: '束缚沉浸',
    text: '如果被深爱的人蒙住双眼或轻柔束缚手腕，行动受限反而会让我的每一寸感官瞬间变得极度敏感。',
    weights: { rope_bunny: 2, submissive: 0.8 },
  },
  {
    id: 'b10',
    order: 10,
    tag: '宠溺守护',
    text: '我非常享受在亲密前后细心照顾伴侣情绪、用温柔又带点管束感的语气宠溺和安抚对方。',
    weights: { caregiver: 2, dominant: 0.4 },
  },
  {
    id: 'b11',
    order: 11,
    tag: '纯爱底色',
    text: '对我而言，温暖平等、深情凝视与毫无压迫感的相拥，才是最理想、最令我心动的方式。',
    weights: { vanilla: 2, sensualist: 0.4 },
  },
  {
    id: 'b12',
    order: 12,
    tag: '言语撩拨',
    text: '我擅长并且热衷于用低沉暧昧的耳语、大胆直白的挑逗或故意延迟满足，把伴侣撩到面红耳赤。',
    weights: { teaser: 2, dominant: 0.6 },
  },
  {
    id: 'b13',
    order: 13,
    tag: '视觉电影感',
    text: '镜子里的倒影、对方情动失神时的微表情、以及有质感的穿搭与光影，会极大地放大我的兴致。',
    weights: { voyeur: 2, sensualist: 0.6 },
  },
  {
    id: 'b14',
    order: 14,
    tag: '新奇探索',
    text: '我对没尝试过的角色扮演、私密道具或不同空间的微醺约会充满好奇，很乐意和伴侣不断解锁新地图。',
    weights: { experimentalist: 2, vanilla: -0.8 },
  },
  {
    id: 'b15',
    order: 15,
    tag: '双面弹性',
    text: '我并不想永远固定在同一边——有时渴望彻底掌控对方，换个夜晚又很想卸下防备被对方主导。',
    weights: { switch: 2.2 },
  },
  {
    id: 'b16',
    order: 16,
    tag: '开放观念',
    text: '在完全坦诚和双方知情同意的前提下，我对非传统或更开放多元的亲密关系讨论持宽容好奇态度。',
    weights: { non_monogamist: 2, experimentalist: 0.6 },
  },
  {
    id: 'b17',
    order: 17,
    tag: '掌控自信',
    text: '当伴侣主动把主动权交给我、轻声问我“接下来听你的”时，我内心会涌起极强的掌控与成就感。',
    weights: { dominant: 1.8, caregiver: 0.5 },
  },
  {
    id: 'b18',
    order: 18,
    tag: '柔顺回应',
    text: '在亲密氛围里被伴侣温柔夸奖“真乖”或被笃定地牵引动作，会让我产生强烈的被偏爱与满足感。',
    weights: { submissive: 1.8, rope_bunny: 0.5 },
  },
  {
    id: 'b19',
    order: 19,
    tag: '反差试探',
    text: '就算内心早就心动了，我也喜欢故意装作镇定或轻轻推开一点，看看伴侣会不会更霸道地拉回我。',
    weights: { brat: 1.8, primal_prey: 0.6 },
  },
  {
    id: 'b20',
    order: 20,
    tag: '掌控反差',
    text: '看到平时高冷理智的人在我面前一点点失去镇定、却又嘴硬不肯承认的样子，我觉得极具吸引力。',
    weights: { brat_tamer: 1.8, teaser: 0.8 },
  },
  {
    id: 'b21',
    order: 21,
    tag: '触觉温度',
    text: '冰块与温热唇瓣的温差、羽毛或丝绸拂过肌肤的细腻刺激，会让我瞬间起一层愉悦的鸡皮疙瘩。',
    weights: { sensualist: 1.8, experimentalist: 0.7 },
  },
  {
    id: 'b22',
    order: 22,
    tag: '野性直觉',
    text: '亲密到深处时，带有轻微抓握力道、急促低吼或颈侧留痕的原始激情，比克制礼貌更让我上头。',
    weights: { primal_hunter: 1.6, primal_prey: 1.2 },
  },
  {
    id: 'b23',
    order: 23,
    tag: '仪式束缚',
    text: '我欣赏精致的束缚美感，觉得用丝巾或软绳在双方安全约定下制造一点“无力挣脱”非常性感。',
    weights: { rigger: 1.5, rope_bunny: 1.5 },
  },
  {
    id: 'b24',
    order: 24,
    tag: '温柔兜底',
    text: '激情过后替伴侣披上外衣、倒杯温水并轻拍安抚，这种细致的守护感对我而言本身就极具魅力。',
    weights: { caregiver: 1.8, vanilla: 0.6 },
  },
  {
    id: 'b25',
    order: 25,
    tag: '反感压迫',
    text: '任何带有命令口吻、权力高低差或束缚意味的互动，都会让我迅速出戏甚至感到不自在。',
    weights: { vanilla: 2, dominant: -1, submissive: -1 },
  },
  {
    id: 'b26',
    order: 26,
    tag: '耳畔挑逗',
    text: '在亲密时一边注视对方眼睛，一边用言语精准描述此刻的感受与渴望，能把氛围推向极致。',
    weights: { teaser: 1.8, voyeur: 0.6 },
  },
  {
    id: 'b27',
    order: 27,
    tag: '镜头与凝视',
    text: '我喜欢在昏暗暖光下认真端详伴侣的身体线条与神情变化，被对方专注凝视时同样会感到心跳加速。',
    weights: { voyeur: 1.8, sensualist: 0.5 },
  },
  {
    id: 'b28',
    order: 28,
    tag: '情境剧场',
    text: '偶尔和伴侣玩一点“假装陌生人在酒吧搭讪”或特定身份设定的角色扮演，会让我觉得特别刺激有趣。',
    weights: { experimentalist: 1.8, teaser: 0.6 },
  },
  {
    id: 'b29',
    order: 29,
    tag: '遇强则柔',
    text: '面对温和乖巧的伴侣我会自然变得强势主导；而遇到气场比我更笃定的人时，我也乐意柔软顺从。',
    weights: { switch: 2, dominant: 0.4, submissive: 0.4 },
  },
  {
    id: 'b30',
    order: 30,
    tag: '情感边界',
    text: '相比传统严格的排他占有，我更相信成年人可以通过坦诚沟通，自由定制只属于彼此的关系规则。',
    weights: { non_monogamist: 1.8, experimentalist: 0.4 },
  },
  {
    id: 'b31',
    order: 31,
    tag: '延迟满足',
    text: '在伴侣最渴望靠近的时刻故意停顿半拍、吊足胃口再温柔给予，这种掌控分寸的游戏让我着迷。',
    weights: { dominant: 1.4, teaser: 1.5, brat_tamer: 0.6 },
  },
  {
    id: 'b32',
    order: 32,
    tag: '被安排感',
    text: '如果伴侣提前定好私密酒店、挑好香氛并轻声告诉我“今晚什么都不用想，听我安排”，我会彻底沦陷。',
    weights: { submissive: 1.5, sensualist: 1.0, rope_bunny: 0.4 },
  },
  {
    id: 'b33',
    order: 33,
    tag: '逃逸拉扯',
    text: '亲密互动里带有一点点你追我躲、半推半就的俏皮拉扯，比一上来就乖乖配合更有心跳感。',
    weights: { brat: 1.4, primal_prey: 1.4 },
  },
  {
    id: 'b34',
    order: 34,
    tag: '征服护短',
    text: '我既想在私密时刻看到对方完全臣服于我，又想在现实生活里把对方护在羽翼之下不容外人欺负。',
    weights: { caregiver: 1.5, dominant: 1.2, primal_hunter: 0.7 },
  },
  {
    id: 'b35',
    order: 35,
    tag: '细节控',
    text: '相比急促强烈的高强度刺激，我更沉醉于绵长、有呼吸感、注重触觉与听觉层次的慢燃体验。',
    weights: { sensualist: 1.6, vanilla: 1.0 },
  },
  {
    id: 'b36',
    order: 36,
    tag: '身份互换',
    text: '如果同一个夜晚前半段由我掌控全局，后半段反被伴侣压制接管节奏，这种攻守逆转会让我无比着迷。',
    weights: { switch: 2, experimentalist: 0.7 },
  },
];

const ALL_ROLE_IDS = Object.keys(BDSM_ROLES) as BdsmRoleId[];

export function calculateBdsmReport(answers: Record<string, LikertValue>): BdsmReport {
  const weightedSum: Record<BdsmRoleId, number> = {} as Record<BdsmRoleId, number>;
  const weightTotal: Record<BdsmRoleId, number> = {} as Record<BdsmRoleId, number>;

  ALL_ROLE_IDS.forEach((id) => {
    weightedSum[id] = 0;
    weightTotal[id] = 0;
  });

  let answeredCount = 0;
  for (const q of BDSM_QUESTIONS) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    answeredCount += 1;
    // Normalize 1..5 -> 0..1
    const norm = (raw - 1) / 4;
    for (const [roleKey, weight] of Object.entries(q.weights)) {
      const id = roleKey as BdsmRoleId;
      if (weight === undefined) continue;
      if (weight > 0) {
        weightedSum[id] += norm * weight;
        weightTotal[id] += weight;
      } else {
        const absW = Math.abs(weight);
        weightedSum[id] += (1 - norm) * absW;
        weightTotal[id] += absW;
      }
    }
  }

  const rawScores: Record<BdsmRoleId, number> = {} as Record<BdsmRoleId, number>;
  ALL_ROLE_IDS.forEach((id) => {
    const pct = weightTotal[id] > 0 ? Math.round((weightedSum[id] / weightTotal[id]) * 100) : 50;
    rawScores[id] = Math.max(4, Math.min(99, pct));
  });

  // Boost Switch naturally when both Dominant and Submissive are strong
  const minDomSub = Math.min(rawScores.dominant, rawScores.submissive);
  if (minDomSub >= 55) {
    rawScores.switch = Math.min(99, Math.round(rawScores.switch * 0.65 + minDomSub * 0.45));
  }

  const roles: BdsmRoleScore[] = ALL_ROLE_IDS.map((id) => {
    const meta = BDSM_ROLES[id];
    return {
      id,
      name: meta.name,
      english: meta.english,
      score: rawScores[id],
      tagline: meta.tagline,
      description: meta.description,
    };
  }).sort((a, b) => b.score - a.score);

  const top1 = roles[0];
  const top2 = roles[1];
  const minRole = roles[roles.length - 1];
  const summary =
    top1.score === minRole.score
      ? `你的 16 项角色倾向目前完全均衡（均为 ${top1.score}%），呈现高度中立状态；建议在重测时顺从第一直觉拉开区分度，以解锁更鲜明的暗夜反差角色。`
      : `你的暗夜主色由「${top1.name} (${top1.score}%)」与「${top2.name} (${top2.score}%)」共同勾勒——${top1.tagline}，同时在深层潜意识里携带着${top2.name}的独特反差张力。`;

  return {
    id: `bdsm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    answeredCount,
    totalCount: BDSM_QUESTIONS.length,
    roles,
    topRole: top1,
    summary,
    answers: { ...answers },
  };
}
