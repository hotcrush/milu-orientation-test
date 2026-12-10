import type { LikertValue } from '../types/assessment';

export type SriDimensionId = 'shame' | 'expression' | 'body_relax' | 'permission';

export interface SriQuestion {
  id: string;
  order: number;
  dimension: SriDimensionId;
  tag: string;
  text: string;
  /** If true, higher agreement = LOWER repression (reversed when calculating repression score) */
  reverse?: boolean;
}

export interface SriDimensionResult {
  id: SriDimensionId;
  label: string;
  score: number; // 0 - 100 (higher = higher repression in this area)
  level: string;
  description: string;
}

export interface SriReport {
  id: string;
  createdAt: string;
  answeredCount: number;
  totalCount: number;
  totalIndex: number; // 0 - 100 SRI score
  tierTitle: string;
  tierEnglish: string;
  summary: string;
  deepNote: string;
  dimensions: SriDimensionResult[];
  tips: string[];
  answers: Record<string, LikertValue>;
}

const SRI_DIM_META: Record<SriDimensionId, { label: string }> = {
  shame: { label: '观念束缚与羞耻内耗' },
  expression: { label: '欲望表达顾虑度' },
  body_relax: { label: '亲密紧绷与防备感' },
  permission: { label: '自我愉悦许可门槛' },
};

export const SRI_QUESTIONS: SriQuestion[] = [
  {
    id: 's01',
    order: 1,
    dimension: 'shame',
    tag: '观念内耗',
    text: '当我意识到自己产生强烈的亲密或感官渴望时，内心深处有时会闪过一丝莫名的羞耻或自责感。',
  },
  {
    id: 's02',
    order: 2,
    dimension: 'expression',
    tag: '表达顾虑',
    text: '即使面对非常亲密的伴侣，我也很难直接开口说出自己真正喜欢的触碰方式或亲密节奏。',
  },
  {
    id: 's03',
    order: 3,
    dimension: 'body_relax',
    tag: '身体紧绷',
    text: '在亲密接触的时刻，我常常会下意识审视自己的表现或身材，很难完全关掉理智去纯粹享受。',
  },
  {
    id: 's04',
    order: 4,
    dimension: 'permission',
    tag: '自我许可',
    text: '我认为成年人坦然追求身体愉悦是一件极其健康、自然且值得被善待的事情。',
    reverse: true,
  },
  {
    id: 's05',
    order: 5,
    dimension: 'shame',
    tag: '成长烙印',
    text: '成长环境中对“谈性色变”或过度保守的家庭氛围，至今仍在隐隐影响我对亲密关系的放松程度。',
  },
  {
    id: 's06',
    order: 6,
    dimension: 'expression',
    tag: '主动顾忌',
    text: '如果由我主动向伴侣发出亲密邀请，我会担心显得不够矜持或害怕被对方拒绝后的尴尬。',
  },
  {
    id: 's07',
    order: 7,
    dimension: 'body_relax',
    tag: '失控恐惧',
    text: '我习惯在一切场合保持端庄理智，对于在伴侣面前展露情动、喘息或失神的一面感到不自在。',
  },
  {
    id: 's08',
    order: 8,
    dimension: 'permission',
    tag: '幻想接纳',
    text: '当我脑海里浮现大胆或小众的亲密幻想时，我能微笑接纳它，而不是急着责怪自己“思想不纯洁”。',
    reverse: true,
  },
  {
    id: 's09',
    order: 9,
    dimension: 'shame',
    tag: '他人评判',
    text: '我非常在意别人是否会觉得我“太开放”或“太保守”，这种隐性目光常让我压抑真实喜好。',
  },
  {
    id: 's10',
    order: 10,
    dimension: 'expression',
    tag: '坦诚沟通',
    text: '当亲密过程中的某个动作让我不够舒适时，我能够自然温和地提醒伴侣调整，而不是默默忍耐。',
    reverse: true,
  },
  {
    id: 's11',
    order: 11,
    dimension: 'body_relax',
    tag: '环境依赖',
    text: '哪怕在私密安全的房间里，一点点光线太亮或微小声响都会让我立刻分心、身体瞬间紧绷起来。',
  },
  {
    id: 's12',
    order: 12,
    dimension: 'permission',
    tag: '愉悦愧疚',
    text: '有时我觉得只有把工作和责任全都完美完成，才“配得上”放松去享受浪漫与亲密。',
  },
  {
    id: 's13',
    order: 13,
    dimension: 'shame',
    tag: '坦然讨论',
    text: '和信任的好友或伴侣聊起亲密偏好、情感需求时，我基本能够大方自然，不会面红耳赤想逃避。',
    reverse: true,
  },
  {
    id: 's14',
    order: 14,
    dimension: 'expression',
    tag: '隐藏幻想',
    text: '我心里其实藏着不少隐秘的心动点或小癖好，但因为怕被误解，几乎从来没有向任何人提起过。',
  },
  {
    id: 's15',
    order: 15,
    dimension: 'body_relax',
    tag: '沉浸能力',
    text: '在信任的人怀里，我很容易卸下所有防备，全心全意沉入当下的呼吸、体温与感官感受之中。',
    reverse: true,
  },
  {
    id: 's16',
    order: 16,
    dimension: 'permission',
    tag: '自我关怀',
    text: '哪怕处于单身阶段，我也会尊重并温柔照顾自己的身体感受与情绪宣泄，而不觉得这难以启齿。',
    reverse: true,
  },
  {
    id: 's17',
    order: 17,
    dimension: 'shame',
    tag: '道德焦虑',
    text: '享受完热烈亲密的夜晚后，我偶尔会在清醒的次日早晨产生莫名的空虚感或自我怀疑。',
  },
  {
    id: 's18',
    order: 18,
    dimension: 'expression',
    tag: '被动等待',
    text: '我往往期待伴侣“自己猜到我想要什么”，因为由我自己直白说出口总觉得太羞耻或破坏美感。',
  },
  {
    id: 's19',
    order: 19,
    dimension: 'body_relax',
    tag: '理智刹车',
    text: '很多时候明明情绪已经升温了，大脑却突然冒出各种杂念和顾虑，像踩了急刹车一样瞬间冷静。',
  },
  {
    id: 's20',
    order: 20,
    dimension: 'permission',
    tag: '欲望正当性',
    text: '如果我比伴侣表现出更高的亲密热情，我会隐隐觉得不好意思，进而刻意压低自己的需求。',
  },
  {
    id: 's21',
    order: 21,
    dimension: 'shame',
    tag: '观念松绑',
    text: '我已经能够区分“外界的刻板道德评价”和“成年人自愿愉悦的真实健康”，不再为此过度内耗。',
    reverse: true,
  },
  {
    id: 's22',
    order: 22,
    dimension: 'expression',
    tag: '边界清晰',
    text: '在亲密互动中，我敢于发出真实的声音、反馈和引导，让伴侣清楚感受到我的愉悦与界限。',
    reverse: true,
  },
  {
    id: 's23',
    order: 23,
    dimension: 'body_relax',
    tag: '自我审视',
    text: '比起专注体会身体本身的快感，我经常花更多精力去担心“对方此刻对我的感觉满不满意”。',
  },
  {
    id: 's24',
    order: 24,
    dimension: 'permission',
    tag: '欲望克制',
    text: '我习惯长期克制自己的感官与亲密渴望，甚至常常说服自己“其实我根本不需要这些”。',
  },
];

function getDimLevel(score: number): string {
  if (score >= 75) return '显著压抑';
  if (score >= 55) return '中度克制';
  if (score >= 35) return '轻度保留';
  return '松弛自在';
}

function getDimDesc(id: SriDimensionId, score: number): string {
  switch (id) {
    case 'shame':
      return score >= 55
        ? '过往观念或外界凝视仍在潜意识里制造轻微羞耻内耗，让你难以彻底坦荡地肯定自己的渴望。'
        : '你对成年人的欲望与亲密本能抱有健康、坦然的态度，较少被陈旧羞耻感绑架。';
    case 'expression':
      return score >= 55
        ? '你内心其实很有感受力，但在开口表达喜好、发出邀请或指出不适时容易顾虑重重。'
        : '你较敢于在信任关系里坦诚表达喜好与边界，这能大幅提升双方的亲密默契。';
    case 'body_relax':
      return score >= 55
        ? '亲密时刻大脑的“自我审视”和理智刹车容易启动，让你难以完全松弛地沉入感官体验。'
        : '你在安全环境中具备良好的沉浸能力，能够较顺畅地放下紧绷去感受呼吸与体温。';
    case 'permission':
      return score >= 55
        ? '你习惯对自己严苛克制，总觉得需要足够理由才“配得上”享受愉悦，无形中拉高了自我许可门槛。'
        : '你认可并善待自己的正当愉悦需求，愿意为自己的快乐与舒适留出空间。';
  }
}

export function calculateSriReport(answers: Record<string, LikertValue>): SriReport {
  const buckets: Record<SriDimensionId, number[]> = {
    shame: [],
    expression: [],
    body_relax: [],
    permission: [],
  };

  let answeredCount = 0;
  for (const q of SRI_QUESTIONS) {
    const raw = answers[q.id];
    if (raw === undefined) continue;
    answeredCount += 1;
    const eff = q.reverse ? 6 - raw : raw;
    buckets[q.dimension].push(eff);
  }

  const dimOrder: SriDimensionId[] = ['shame', 'expression', 'body_relax', 'permission'];
  const dimensions: SriDimensionResult[] = dimOrder.map((id) => {
    const vals = buckets[id];
    const avg = vals.length > 0 ? vals.reduce((s, n) => s + n, 0) / vals.length : 3;
    const score = Math.round(((avg - 1) / 4) * 100);
    return {
      id,
      label: SRI_DIM_META[id].label,
      score,
      level: getDimLevel(score),
      description: getDimDesc(id, score),
    };
  });

  const totalIndex = Math.round(
    dimensions.reduce((sum, d) => sum + d.score, 0) / dimensions.length
  );

  let tierTitle: string;
  let tierEnglish: string;
  let summary: string;
  let deepNote: string;
  let tips: string[];

  if (totalIndex < 28) {
    tierTitle = '澄明自在型 · 极低性压抑';
    tierEnglish = 'Unbound & Self-Accepting';
    summary = '你与自己的身体和欲望保持着非常健康松弛的和解状态，既坦荡热忱，又懂得温柔守护边界。';
    deepNote =
      '你几乎不受无谓的羞耻感或过度自我审视困扰，能够把亲密与愉悦视为生命里自然且美好的滋养。这份稀缺的松弛感，也让你很容易在关系中带给伴侣安心和感染力。';
    tips = [
      '继续保持这份对自我欲望的坦然接纳，同时在遇到相对慢热或拘谨的伴侣时，给予多一份耐心与引导。',
      '松弛自在之外，依然坚持“知情同意与清晰边界”，让每一次亲密都既炽热又安全。',
      '可以偶尔尝试更细腻的感官与氛围探索，让高质量的亲密体验持续保鲜。',
    ];
  } else if (totalIndex < 48) {
    tierTitle = '轻度克制型 · 慢热优雅派';
    tierEnglish = 'Gentle Reserve · Warm Core';
    summary = '整体接纳度良好，只在面对特定隐秘想法或不够熟悉的环境时，才会亮起柔和的克制信号。';
    deepNote =
      '你并非抗拒亲密，而是需要恰当的氛围、充分的信任与安全感作为催化剂。一旦确认伴侣足够温柔可靠，你身上的轻度拘谨会迅速融化，展露出丰沛而细腻的热情。';
    tips = [
      '把你的“慢热”看作保护亲密质感的天线，不必逼自己像电影里那样瞬间投入。',
      '从一些轻松的小表达开始（例如告诉伴侣今天喜欢怎样的灯光、音乐或拥抱力度），逐步降低表达门槛。',
      '亲密时试着把注意力从“我表现得好不好”移回到“我此刻皮肤和呼吸的感觉如何”。',
    ];
  } else if (totalIndex < 68) {
    tierTitle = '外冷内热拉扯型 · 中度性压抑';
    tierEnglish = 'Guarded Passion · Inner Pull';
    summary = '你的内心其实藏着丰富的感官与情感渴望，但理性刹车、顾虑眼光与羞耻感时常在暗中拉住缰绳。';
    deepNote =
      '这是一种非常典型的现代成年人状态：白天的高度自律与体面延伸到了私密世界里。你越是渴望彻底沉溺，大脑里的“旁观者”就越容易跳出来评判自己，导致欲望和克制反复拉扯。';
    tips = [
      '试着和伴侣用“非面对面”的轻松方式交流偏好（例如借助双人愿望清单），跳过当面开口的尴尬。',
      '允许自己在私密空间里暂时摘下“懂事、体面、完美”的面具，不完美的喘息和失神其实格外迷人。',
      '觉察脑中冒出的羞耻声音：问问自己，那是你真正的感受，还是早年外界灌输的陈旧规训？',
    ];
  } else {
    tierTitle = '高自控防御型 · 显著性压抑';
    tierEnglish = 'High Self-Control · Protective Shell';
    summary = '你可能长期习惯用高度克制来保护自己，把真实的感官与亲密需求严密地锁在厚重外壳之下。';
    deepNote =
      '高分并不代表你“有问题”，往往说明你过去或许经历过保守环境的长期规训、缺乏安全表达渠道，或曾在关系里感到不够被尊重。这层防御外壳曾经保护过你，但现在你可以慢慢决定什么时候为自己留一扇透气的窗。';
    tips = [
      '无需强迫自己一夜之间变得大胆——先从接纳“拥有渴望本身毫无错处”这一温和念头开始。',
      '在完全私密的独处时光里，通过香氛、热浴、舒缓音乐重新建立与自己身体的友善连接，减少自我挑剔。',
      '如果过往经历带来了持续的焦虑或排斥感，寻找友善的心理咨询师聊一聊，会是一份非常温柔的自我疗愈。',
    ];
  }

  return {
    id: `sri-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    answeredCount,
    totalCount: SRI_QUESTIONS.length,
    totalIndex,
    tierTitle,
    tierEnglish,
    summary,
    deepNote,
    dimensions,
    tips,
    answers: { ...answers },
  };
}
