import { ARCHETYPES } from '../data/archetypes';
import {
  DIMENSION_META,
  DIMENSION_ORDER,
  getQuestionsByMode,
  SUB_TRAIT_META,
} from '../data/questions';
import type {
  AnswersMap,
  ArchetypeProfile,
  AssessmentReport,
  DimensionKey,
  DimensionResult,
  GenderIdentity,
  PowerDynamicProfile,
  PowerRoleCode,
  Question,
  SensualQuadrantProfile,
  SubTraitKey,
  SubTraitResult,
  TestMode,
} from '../types/assessment';

const SUB_TRAIT_ORDER: SubTraitKey[] = [
  'atmosphere',
  'tactile',
  'restraint',
  'roleplay',
  'aftercare',
  'consent',
];

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function getEffectiveValue(question: Question, raw: number): number {
  return question.reverse ? 6 - raw : raw;
}

function toPercent(avg1To5: number): number {
  return Math.round(clamp(((avg1To5 - 1) / 4) * 100, 0, 100));
}

function getLevelLabel(score: number): string {
  if (score >= 80) return '极高';
  if (score >= 62) return '较高';
  if (score >= 42) return '中等';
  if (score >= 24) return '偏低';
  return '克制';
}

function buildDimensionInterpretation(key: DimensionKey, score: number): string {
  switch (key) {
    case 'dominance':
      if (score >= 72) return '你有着鲜明而自然的主导气场，享受掌控呼吸节奏、主动挑逗与引领伴侣沉沦的快感。';
      if (score >= 48) return '你具备收放自如的主动权意识，在氛围合适时很愿意接管节奏、成为占据上风的一方。';
      return '你在亲密互动中并不执着于强势支配，更倾向舒缓平等或把主导权交给信任的伴侣。';
    case 'submission':
      if (score >= 72) return '你非常享受在安全笃定的怀抱里交出控制权，被温柔引领与轻度管束会让你彻底松弛沉溺。';
      if (score >= 48) return '面对足够令你心安和欣赏的对象时，你愿意适度卸下防备、体验被主导的微醺愉悦。';
      return '你对被指令或被动顺从的兴趣较低，更习惯保持清晰的自主节奏与掌控感。';
    case 'sensuality':
      if (score >= 72) return '你的感官敏锐度极高，体温、低语、眼神与指尖的细微触碰都能迅速点燃全身心跳。';
      if (score >= 48) return '你拥有自然且健康的感官响应，在舒适的氛围与契合对象面前能够顺畅释放热情。';
      return '你的生理与感官唤醒相对慢热或克制，相比纯感官刺激，你更在意氛围质感与精神默契。';
    case 'romance':
      if (score >= 72) return '深情对视、情绪铺垫与专属仪式感是你不可或缺的底色，有爱的亲密对你才真正动人。';
      if (score >= 48) return '你既欣赏细腻浪漫的情调，也能在化学反应强烈时坦然享受当下的亲密流动。';
      return '你对繁复恋爱仪式感依赖较低，更看重直率坦荡的化学反应与身体契合本身。';
    case 'openness':
      if (score >= 72) return '你对新鲜情趣、角色代入与打破常规的私密玩法充满好奇，想象力是你的独特魅力。';
      if (score >= 48) return '你在熟悉与信任的基础上愿意适度尝试新花样，兼顾经典质感与偶尔的小惊喜。';
      return '你偏爱纯粹、经典、不浮夸的亲密质感，过多的花样或道具反而容易分散你的专注。';
    case 'tension':
      if (score >= 72) return '推拉暧昧、排他独占与微失控边缘的心跳拉扯对你有着极强魔力，越有张力越迷人。';
      if (score >= 48) return '适度的眼神挑逗与轻度占有感能为你增添情调，但你仍看重整体氛围的舒适与分寸。';
      return '你更偏爱温暖平缓、毫无压迫感的亲密流动，对带有博弈或压迫意味的张力兴趣不大。';
    case 'attachment':
      if (score >= 72) return '亲密前后的相拥、耳语与情绪回应（Aftercare）对你至关重要，温暖的确认感让你倍感幸福。';
      if (score >= 48) return '你享受适度的事后温存与拥抱，同时也能在亲密与各自休息之间找到自然平衡。';
      return '你在亲密后偏好清爽利落的独立空间，不需要过分黏腻的情感粘连也能感到满足。';
    case 'boundary':
      if (score >= 72) return '你在热烈微醺中依然保持高度清醒与分寸，擅长坦诚沟通需求，也极度尊重双方安全底线。';
      if (score >= 48) return '你具备良好的基本边界意识，但在极度投入或面对深爱之人时偶尔需要提醒自己倾听内心。';
      return '你在亲密关系中容易因为迁就或怕扫兴而压抑真实感受，多练习温柔说“不”会让你更自在。';
  }
}

function computePowerDynamic(dom: number, sub: number): PowerDynamicProfile {
  const isEgalitarian = dom <= 52 && sub <= 52;
  if (isEgalitarian) {
    return {
      code: 'EQUAL',
      balancePosition: 50,
      domScore: dom,
      subScore: sub,
      label: '平等流动型 · 无明显权力差偏好',
      description:
        '你在主导与臣服两个维度上均保持平和克制，相比带有控制或顺从色彩的权力拉扯，你更偏爱自然平等、温柔互映的亲密相处。',
      isEgalitarian: true,
    };
  }

  const sum = dom + sub;
  const balancePosition = sum > 0 ? Math.round((sub / sum) * 100) : 50;
  const diff = dom - sub;

  let code: PowerRoleCode;
  let label: string;
  let description: string;

  if (dom >= 55 && sub >= 55 && Math.abs(diff) <= 18) {
    code = 'SWITCH';
    label = '自由切换 · Switch（攻守皆宜）';
    description =
      '你同时拥有清晰的掌控欲与沉浸配合的弹性，能随伴侣气质与当晚氛围在“引领者”与“沦陷者”之间自在游走。';
  } else if (diff >= 26) {
    code = 'DOM';
    label = '主导掌控 · Dom 倾向显著';
    description =
      '你在亲密互动中明显倾向主导节奏、引领呼吸与情绪走向，主动掌控局面的笃定感会为你带来强烈愉悦。';
  } else if (diff >= 10) {
    code = 'DOM_LEAN';
    label = '偏主导切换 · Dom-Leaning Switch';
    description =
      '你整体更偏爱掌握主动与节奏，但在遇到极度契合且强势笃定的对象时，也保留着偶尔交出防备的微妙空间。';
  } else if (diff <= -26) {
    code = 'SUB';
    label = '臣服配合 · Sub 倾向显著';
    description =
      '你在完全信任的亲密对象面前渴望卸下防备、交付节奏，享受被笃定引领与温柔占有所带来的深层释放。';
  } else if (diff <= -10) {
    code = 'SUB_LEAN';
    label = '偏臣服切换 · Sub-Leaning Switch';
    description =
      '你整体更享受被引导、被偏爱与顺从配合的松弛感，但在气氛到位时也能主动挑逗、展露意想不到的掌控欲。';
  } else {
    code = 'SWITCH';
    label = '平衡切换 · 灵活 Switch';
    description =
      '你在主导与配合之间保持巧妙的平衡，既不执着于绝对控制，也不盲目顺从，最看重与伴侣当下碰撞出的真实默契。';
  }

  return {
    code,
    balancePosition,
    domScore: dom,
    subScore: sub,
    label,
    description,
    isEgalitarian: false,
  };
}

function computeSensualQuadrant(
  romance: number,
  sensuality: number
): SensualQuadrantProfile {
  if (romance >= 55 && sensuality >= 55) {
    return {
      romanceScore: romance,
      sensualityScore: sensuality,
      label: '灵肉共振 · 深情炽热型',
      description:
        '你的浪漫情怀与感官热忱双双饱满——既沉醉于眼神交汇与情绪铺垫，也能在身体靠近时毫无保留地燃烧释放。',
    };
  }
  if (romance >= 55 && sensuality < 55) {
    return {
      romanceScore: romance,
      sensualityScore: sensuality,
      label: '纯爱引领 · 慢热蓄能型',
      description:
        '你的亲密开关高度依赖爱意、安全感与氛围铺垫；相比直奔主题的身体冲动，细腻的情绪流动更能打动你。',
    };
  }
  if (romance < 55 && sensuality >= 55) {
    return {
      romanceScore: romance,
      sensualityScore: sensuality,
      label: '感官直觉 · 炽烈火花型',
      description:
        '你对气息、体温与当下的化学反应极为敏锐，享受坦荡直接的感官愉悦，不太被繁琐的传统恋爱剧本束缚。',
    };
  }
  return {
    romanceScore: romance,
    sensualityScore: sensuality,
    label: '克制留白 · 高级审美型',
    description:
      '你在浪漫依赖与感官冲动上都保持着优雅的分寸感，偏爱点到为止的暧昧张力、舒适自由的节奏与洁净审美。',
  };
}

function selectArchetype(
  s: Record<DimensionKey, number>,
  power: PowerDynamicProfile
): ArchetypeProfile {
  // 1. Switch when both Dom & Sub are notably high and close
  if (power.code === 'SWITCH' && s.dominance >= 58 && s.submission >= 58) {
    return ARCHETYPES.aurora_switch;
  }

  // 2. Dominant archetypes
  if (power.code === 'DOM' || (power.code === 'DOM_LEAN' && s.dominance >= 64)) {
    if (s.tension >= 68) {
      return ARCHETYPES.crimson_hunter;
    }
    return ARCHETYPES.velvet_dom;
  }

  // 3. Submissive archetypes
  if (power.code === 'SUB' || (power.code === 'SUB_LEAN' && s.submission >= 64)) {
    if (s.sensuality >= 66 || s.openness >= 64) {
      return ARCHETYPES.velvet_rose;
    }
    return ARCHETYPES.moonlit_sub;
  }

  // 4. Openness / Kink Explorer
  if (s.openness >= 68 && s.sensuality >= 58) {
    return ARCHETYPES.ember_explorer;
  }

  // 5. Romantic / Slow-burn
  if (s.romance >= 68) {
    if (s.sensuality <= 48 && s.boundary >= 58) {
      return ARCHETYPES.amber_slowburn;
    }
    return ARCHETYPES.whispering_romantic;
  }

  // 6. Autonomous / Clear boundary & low attachment
  if (s.boundary >= 68 && s.attachment <= 45) {
    return ARCHETYPES.frost_sovereign;
  }

  // 7. Quiet aesthetic muse (including purely neutral all-50 responses)
  if (s.sensuality <= 52 && s.tension <= 52) {
    return ARCHETYPES.stillwater_muse;
  }

  // Fallback by highest dominant trait
  if (s.dominance > s.submission + 8) return ARCHETYPES.velvet_dom;
  if (s.submission > s.dominance + 8) return ARCHETYPES.moonlit_sub;
  if (s.openness >= 60) return ARCHETYPES.ember_explorer;
  return ARCHETYPES.aurora_switch;
}

export function calculateAssessmentReport(params: {
  mode: TestMode;
  gender: GenderIdentity;
  answers: AnswersMap;
}): AssessmentReport {
  const { mode, gender, answers } = params;
  const activeQuestions = getQuestionsByMode(mode);

  const dimBuckets = {} as Record<DimensionKey, number[]>;
  for (const key of DIMENSION_ORDER) dimBuckets[key] = [];

  const subBuckets = {} as Record<SubTraitKey, number[]>;
  for (const key of SUB_TRAIT_ORDER) subBuckets[key] = [];

  let answeredCount = 0;
  for (const q of activeQuestions) {
    const raw = answers[q.id];
    if (raw !== undefined) {
      answeredCount += 1;
      const eff = getEffectiveValue(q, raw);
      dimBuckets[q.dimension].push(eff);
      subBuckets[q.subTrait].push(eff);
    }
  }

  const scoreMap = {} as Record<DimensionKey, number>;
  const dimensions: DimensionResult[] = DIMENSION_ORDER.map((key) => {
    const vals = dimBuckets[key];
    const avg = vals.length > 0 ? vals.reduce((sum, v) => sum + v, 0) / vals.length : 3;
    const score = toPercent(avg);
    scoreMap[key] = score;
    const meta = DIMENSION_META[key];
    return {
      key,
      label: meta.label,
      shortLabel: meta.shortLabel,
      score,
      levelLabel: getLevelLabel(score),
      interpretation: buildDimensionInterpretation(key, score),
    };
  });

  const subTraits: SubTraitResult[] = SUB_TRAIT_ORDER.map((key) => {
    const vals = subBuckets[key];
    const avg = vals.length > 0 ? vals.reduce((sum, v) => sum + v, 0) / vals.length : 3;
    const meta = SUB_TRAIT_META[key];
    return {
      key,
      label: meta.label,
      score: toPercent(avg),
      caption: meta.caption,
    };
  });

  const powerDynamic = computePowerDynamic(scoreMap.dominance, scoreMap.submission);
  const sensualQuadrant = computeSensualQuadrant(scoreMap.romance, scoreMap.sensuality);
  const archetype = selectArchetype(scoreMap, powerDynamic);

  const personalizedAdvice = [...archetype.guidance];
  if (scoreMap.boundary < 48) {
    personalizedAdvice[2] =
      '你的“边界清醒度”得分偏低——在亲密关系里，真正的性感始于安心与自愿。试着提前和伴侣约定安全词，绝不为了怕扫兴而委屈自己的真实感受。';
  } else if (scoreMap.attachment >= 78 && archetype.id !== 'moonlit_sub') {
    personalizedAdvice[2] =
      '你对事后温存（Aftercare）的隐秘渴望其实非常高。大方邀请伴侣在激情褪去后多抱抱你、低声安抚一会儿，能让整段亲密体验圆满升华。';
  }

  return {
    id: `milu-pref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    mode,
    gender,
    answeredCount,
    totalCount: activeQuestions.length,
    archetype,
    powerDynamic,
    sensualQuadrant,
    dimensions,
    subTraits,
    personalizedAdvice,
    answers: { ...answers },
  };
}
