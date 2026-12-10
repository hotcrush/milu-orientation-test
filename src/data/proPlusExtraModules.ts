import type { LikertValue } from '../types/assessment';

// ============================================================================
// 1. KINK SPECTRUM 12 (36 Questions = 12 Dimensions × 3 Questions)
// ============================================================================

export type KinkDimId =
  | 'audio'
  | 'visual'
  | 'marking'
  | 'deprivation'
  | 'temperature'
  | 'praise'
  | 'verbal_edge'
  | 'tease_edge'
  | 'semi_public'
  | 'texture'
  | 'scenario'
  | 'aftercare';

export interface KinkDimMeta {
  id: KinkDimId;
  label: string;
  english: string;
  note: string;
}

export interface KinkQuestion {
  id: string;
  order: number;
  dim: KinkDimId;
  text: string;
}

export interface KinkReport {
  id: string;
  createdAt: string;
  scores: {
    id: KinkDimId;
    label: string;
    english: string;
    score: number; // 0 - 100
    note: string;
  }[];
  top3: { id: KinkDimId; label: string; english: string; score: number }[];
  headline: string;
  summary: string;
}

export const KINK_DIMS: KinkDimMeta[] = [
  { id: 'audio', label: '声控与喘息', english: 'Audio & Breath', note: '低沉声线、耳畔气声与情动低喘能瞬间击穿你的理智防线。' },
  { id: 'visual', label: '镜面与光影', english: 'Visual & Mirror', note: '明亮柔光、镜中倒影与注视对方失神神态对你极具催化力。' },
  { id: 'marking', label: '咬痕与留印', english: 'Marking & Bite', note: '轻咬锁骨、短暂吻痕与排他印记会带给你强烈的归属刺激。' },
  { id: 'deprivation', label: '蒙眼与失控', english: 'Sensory Blindfold', note: '遮蔽视线或轻柔限制动作后，你的触觉与听觉敏感度会成倍放大。' },
  { id: 'temperature', label: '冰火温差感', english: 'Temperature Play', note: '冰凉与滚烫的肌肤温差反差能带来极致的战栗愉悦。' },
  { id: 'praise', label: '夸奖瘾', english: 'Praise Kink', note: '伴侣在耳边反复夸奖“真乖”“好迷人”能瞬间让你彻底融化。' },
  { id: 'verbal_edge', label: '强势言语调侃', english: 'Verbal Edge', note: '合意前提下略带挑衅、直白强势的言语交锋会大幅推高张力。' },
  { id: 'tease_edge', label: '延迟满足控场', english: 'Tease & Edging', note: '在临界点故意放慢节奏、拉长等待与求而不得的过程令你着迷。' },
  { id: 'semi_public', label: '半开放紧张感', english: 'Semi-Public Thrill', note: '落地窗夜景、隐蔽车内或仅隔一门环境的微妙紧张感极易点燃你。' },
  { id: 'texture', label: '材质与私密穿搭', english: 'Lingerie & Texture', note: '丝绸、蕾丝、皮革、衬衫或特定颈饰质感是你的强力视觉开关。' },
  { id: 'scenario', label: '反差剧情扮演', english: 'Roleplay Scenario', note: '陌生人邂逅或特定身份反差剧情能让你迅速进入电影级沉浸。' },
  { id: 'aftercare', label: '深度事后温存', english: 'Deep Aftercare', note: '高浓度互动后的紧拥、轻抚与情绪回落确认对你至关重要。' },
];

const RAW_KINK_QS: { dim: KinkDimId; text: string }[] = [
  // Round 1 (1-12)
  { dim: 'audio', text: '伴侣刻意压低嗓音在耳边说一句话，往往比直接肢体接触更快让我呼吸变乱。' },
  { dim: 'visual', text: '相比全黑环境，我更喜欢开一盏柔光或在镜子前看清彼此每一个微表情。' },
  { dim: 'marking', text: '在隐蔽处留下或被留下带着占有欲的轻咬痕迹，次日看到时会让我暗暗心跳加速。' },
  { dim: 'deprivation', text: '蒙上眼睛暂时看不见下一步动作落点时，我全身的触觉神经会瞬间高度紧绷和兴奋。' },
  { dim: 'temperature', text: '含一口微凉饮品后再去吻热烫的肌肤，这种冰火反差让我觉得格外上头。' },
  { dim: 'praise', text: '在亲密时刻被伴侣用低沉温柔的语气夸奖“做得真好”或“真乖”，会让我瞬间心软沦陷。' },
  { dim: 'verbal_edge', text: '合意前提下，带有一点强势命令或直白挑逗的言语刺激，比客客气气的情话更燃。' },
  { dim: 'tease_edge', text: '我很迷恋在最渴望靠近的临界点故意停顿数秒，把期待感吊到极致再继续。' },
  { dim: 'semi_public', text: '高层酒店不拉窗帘的落地窗边或深夜车内，那种“随时可能被看见却又安全”的氛围很刺激我。' },
  { dim: 'texture', text: '真丝睡衣、蕾丝边缘、白衬衫或微凉金属饰品贴合皮肤的质感，能迅速勾起我的兴致。' },
  { dim: 'scenario', text: '提前设定一个身份反差小剧本（如久别重逢或陌生人搭讪），会让整晚体验新鲜感倍增。' },
  { dim: 'aftercare', text: '越是激烈高能的亲密之后，我越需要长达十几分钟不说话、只紧紧贴着听心跳的温存。' },

  // Round 2 (13-24)
  { dim: 'audio', text: '亲密时如果周围完全寂静、听不到伴侣的呼吸起伏和声音反馈，我的投入度会明显下降。' },
  { dim: 'visual', text: '我喜欢认真端详伴侣情动时眼神迷离的瞬间，视觉冲击力是我最主要的兴奋源之一。' },
  { dim: 'marking', text: '在情动深处用牙齿轻咬对方肩颈或被对方轻咬，这种带有轻微痛感的标记让我很着迷。' },
  { dim: 'deprivation', text: '当双手被柔软丝带轻束、无法自由碰触只能被动接收刺激时，我的感官会被无限放大。' },
  { dim: 'temperature', text: '温热精油滑过微凉肌肤，或者热毛巾敷过后再轻吹凉气的温差游戏很吸引我。' },
  { dim: 'praise', text: '哪怕平时很独立强势，在私密空间里听到伴侣满眼偏爱的赞美依然会让我彻底卸甲。' },
  { dim: 'verbal_edge', text: '在绝对信任的关系里，伴侣带着坏笑用直白话语点破我的反应，会让我又羞赧又兴奋。' },
  { dim: 'tease_edge', text: '相比速战速决，我更享受长达半小时以上欲迎还拒、反复推拉的慢节奏控场。' },
  { dim: 'semi_public', text: '在隔壁房间有人、必须全程克制压低声音的私密偷欢场景，会让我肾上腺素飙升。' },
  { dim: 'texture', text: '我对伴侣私密穿搭的剪裁、配色与布料触感非常讲究，反差感穿搭往往一秒击中我。' },
  { dim: 'scenario', text: '偶尔和伴侣完全按假想角色对话 10 分钟、不提现实琐事，会让我觉得特别上瘾。' },
  { dim: 'aftercare', text: '亲密结束后替对方擦拭整理、盖好被子并轻吻额头的温柔余韵，是我判断契合度的重要标准。' },

  // Round 3 (25-36)
  { dim: 'audio', text: '隔着语音通话听伴侣贴近麦克风的低沉呼吸与私密耳语，就能让我明显产生生理悸动。' },
  { dim: 'visual', text: '在确保绝对隐私安全的前提下，高质感的光影氛围或镜前互动画面能大幅放大我的兴致。' },
  { dim: 'marking', text: '看到自己留在伴侣身上的红印或吻痕，会给我带来一种难以言喻的掌控与独占满足。' },
  { dim: 'deprivation', text: '戴上降噪耳机只留低音旋律或蒙眼感官剥夺，这类“单通道放大”玩法让我跃跃欲试。' },
  { dim: 'temperature', text: '相比恒温平缓的触碰，结合温感润滑、冰块或温热气息交替的感官刺激更令我难忘。' },
  { dim: 'praise', text: '伴侣在亲密过程中不断确认“你现在太迷人了”，能让我放下所有身材或表现焦虑。' },
  { dim: 'verbal_edge', text: '我喜欢在合意情趣里加入“听话”“不许闭眼”“再说一遍”这类带张力的强语气指令。' },
  { dim: 'tease_edge', text: '让对方（或让自己）在渴望到极点时必须开口说一句求饶情话才给回应，我觉得极具情趣。' },
  { dim: 'semi_public', text: '在露台夜色、私人汤池或远离日常卧室的陌生空间里，我的大胆程度通常会明显翻倍。' },
  { dim: 'texture', text: '撕开丝袜的声响、领带滑过手腕的触感或残留着对方香水味的衬衫，极易触发我的联想。' },
  { dim: 'scenario', text: '在精品酒店大堂假装素不相识地重新搭讪并一起进电梯，是我非常想打卡的剧情。' },
  { dim: 'aftercare', text: '无论过程多么大胆狂野，结束后的情绪托底与轻声肯定都能让我感到无比踏实和被珍视。' },
];

export const KINK_QUESTIONS: KinkQuestion[] = RAW_KINK_QS.map((item, idx) => ({
  id: `k${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  dim: item.dim,
  text: item.text,
}));

export function calculateKinkReport(answers: Record<string, LikertValue>): KinkReport {
  const buckets: Record<KinkDimId, number[]> = {} as Record<KinkDimId, number[]>;
  KINK_DIMS.forEach((d) => (buckets[d.id] = []));

  for (const q of KINK_QUESTIONS) {
    const v = answers[q.id];
    if (v !== undefined) buckets[q.dim].push(v);
  }

  const scores = KINK_DIMS.map((meta) => {
    const arr = buckets[meta.id];
    const avg = arr.length > 0 ? arr.reduce((s, n) => s + n, 0) / arr.length : 1;
    const score = Math.round(((avg - 1) / 4) * 100);
    return { ...meta, score };
  });

  const sorted = [...scores].sort((a, b) => b.score - a.score);
  const top3 = sorted.slice(0, 3).map(({ id, label, english, score }) => ({
    id,
    label,
    english,
    score,
  }));

  const headline = `核心感官开关：${top3[0].label} (${top3[0].score}%) · ${top3[1].label} (${top3[1].score}%)`;
  const summary = `在 12 项进阶感官与情趣维度中，你的最强触发点集中在「${top3[0].label}」「${top3[1].label}」与「${top3[2].label}」。${sorted[0].note}`;

  return {
    id: `kink-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    scores,
    top3,
    headline,
    summary,
  };
}

// ============================================================================
// 2. DUAL CONTROL MODEL: SES (Accelerator) × SIS (Brake) — 24 Questions
// ============================================================================

export type DualAxis = 'ses' | 'sis1' | 'sis2';

export interface DualControlQuestion {
  id: string;
  order: number;
  axis: DualAxis;
  text: string;
}

export interface DualControlReport {
  id: string;
  createdAt: string;
  sesScore: number; // Accelerator (0-100)
  sis1Score: number; // Performance / Distraction Brake (0-100)
  sis2Score: number; // Risk / Consequence Brake (0-100)
  brakeScore: number; // Combined Brake (0-100)
  quadrantTitle: string;
  quadrantEnglish: string;
  summary: string;
  advice: string[];
}

const RAW_DUAL_QS: { axis: DualAxis; text: string }[] = [
  // Round 1
  { axis: 'ses', text: '仅仅看到极具魅力的身影、读到一段暧昧文字或闻到熟悉香气，我就很容易迅速产生兴奋感。' },
  { axis: 'sis1', text: '在亲密过程中，只要闪过“我刚才表现够好吗”的念头，我的兴奋感就会立刻明显降温。' },
  { axis: 'sis2', text: '哪怕门已经反锁，只要想到“万一隔音不好被别人听见”，我就几乎无法进入状态。' },
  // Round 2
  { axis: 'ses', text: '只要伴侣稍微释放一点暗示信号或轻碰我的腰侧，我的“情欲油门”几秒内就能被点燃。' },
  { axis: 'sis1', text: '如果当天工作压力大或脑子里还有待办事项，哪怕对方极力撩拨我也很难真正上头。' },
  { axis: 'sis2', text: '在不够私密或卫生条件略显一般的新环境里，我的身体本能会立刻踩下刹车。' },
  // Round 3
  { axis: 'ses', text: '在观看高张力的影视片段或听见性感声线时，我常常会不自觉地产生强烈的亲密冲动。' },
  { axis: 'sis1', text: '如果伴侣在互动中反应显得稍微冷淡一秒，我就会迅速自我怀疑并失去继续的兴致。' },
  { axis: 'sis2', text: '只要存在哪怕一丁点安全措施隐患或现实后果风险，无论多上头我都会立刻冷静叫停。' },
  // Round 4
  { axis: 'ses', text: '对我来说，和契合的伴侣仅仅是短暂分开几天再见面，就足以激起极其炽热的身体渴望。' },
  { axis: 'sis1', text: '在灯光太亮、觉得自己身材或表情不够完美的时候，我容易分心导致感官兴奋大幅回落。' },
  { axis: 'sis2', text: '如果我感觉这段关系还不够可靠或对方不够尊重我的边界，我很难让身体真正放松响应。' },
  // Round 5
  { axis: 'ses', text: '新鲜的场景、没试过的小情趣或反差氛围，总能像强效助燃剂一样瞬间拉满我的兴致。' },
  { axis: 'sis1', text: '亲密时如果出现一点点节奏不合拍的小插曲，我需要很长时间才能重新找回刚才的感觉。' },
  { axis: 'sis2', text: '一旦担心对方事后会不会把我们的私密细节说出去，我的亲密意愿就会直接归零。' },
  // Round 6
  { axis: 'ses', text: '当我情绪极度愉悦、放松或微醺时，对身体亲近的渴望会自然且密集地涌上来。' },
  { axis: 'sis1', text: '如果我觉得自己在亲密中“必须取悦对方”，这种心理负担反而会让我的快感大打折扣。' },
  { axis: 'sis2', text: '在旅行、车内或半开放空间里，我更多感受到的是“怕被发现的焦虑”而不是刺激。' },
  // Round 7
  { axis: 'ses', text: '比起需要漫长心理铺垫，我的身体往往比大脑更诚实、更快对吸引力做出直观回应。' },
  { axis: 'sis1', text: '只要脑海里突然想到明天早起开会或生活琐事，原本炽热的氛围就会瞬间被浇灭。' },
  { axis: 'sis2', text: '我非常需要百分之百确认环境绝对私密、安全无打扰，才敢彻底松开自己的理智防线。' },
  // Round 8
  { axis: 'ses', text: '总体而言，我认为自己拥有一颗相当敏锐且容易被点燃的感官“油门”。' },
  { axis: 'sis1', text: '在亲密互动中，我经常像一个冷静的旁观者一样审视自己，导致很难完全忘我沉醉。' },
  { axis: 'sis2', text: '比起冒险带来的心跳刺激，我永远把绝对安全感与零风险放在第一位。' },
];

export const DUAL_CONTROL_QUESTIONS: DualControlQuestion[] = RAW_DUAL_QS.map((item, idx) => ({
  id: `dc${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  axis: item.axis,
  text: item.text,
}));

export function calculateDualControlReport(
  answers: Record<string, LikertValue>
): DualControlReport {
  const buckets: Record<DualAxis, number[]> = { ses: [], sis1: [], sis2: [] };
  for (const q of DUAL_CONTROL_QUESTIONS) {
    const v = answers[q.id];
    if (v !== undefined) buckets[q.axis].push(v);
  }
  const toPct = (arr: number[]) => {
    const avg = arr.length > 0 ? arr.reduce((s, n) => s + n, 0) / arr.length : 3;
    return Math.round(((avg - 1) / 4) * 100);
  };

  const sesScore = toPct(buckets.ses);
  const sis1Score = toPct(buckets.sis1);
  const sis2Score = toPct(buckets.sis2);
  const brakeScore = Math.round((sis1Score + sis2Score) / 2);

  let quadrantTitle: string;
  let quadrantEnglish: string;
  let summary: string;
  let advice: string[];

  if (sesScore >= 55 && brakeScore < 55) {
    quadrantTitle = '一触即燃 · 高油门低刹车';
    quadrantEnglish = 'High Gas / Low Brake · Instant Spark';
    summary = '你的兴奋油门极为灵敏，而心理刹车非常轻盈——只要化学反应到位，你能迅速进入忘我炽热的巅峰状态。';
    advice = [
      '你的高唤醒天赋非常有感染力，但在遇到“高刹车”型伴侣时，多给对方留出清场压力和安心铺垫的时间。',
      '低刹车意味着上头极快，提前把安全防护与边界约定变成肌肉记忆，能让你玩得更尽兴无忧。',
    ];
  } else if (sesScore >= 55 && brakeScore >= 55) {
    quadrantTitle = '冰火拉扯 · 高油门高刹车';
    quadrantEnglish = 'High Gas / High Brake · Tension Pull';
    summary = '你内心其实非常容易上头、渴望浓烈，但同时大脑里的表现焦虑或风险刹车也极其灵敏——一秒上头、也容易因小细节瞬间下头。';
    advice = [
      '想解锁你的最高体验，关键不是“猛踩油门”，而是先帮自己“松开刹车”：关掉手机通知、锁好门、调暗灯光。',
      '告诉伴侣哪些小插曲会让你瞬间分心，把环境安全感做足后，你会展现出惊人的炽热一面。',
    ];
  } else if (sesScore < 55 && brakeScore < 55) {
    quadrantTitle = '松弛稳燃 · 低油门低刹车';
    quadrantEnglish = 'Steady Gas / Low Brake · Smooth Burn';
    summary = '你既不容易被廉价刺激冲昏头脑，也不容易陷入无谓焦虑——你的节奏从容温和，在舒适关系里能够稳定而长久地享受亲密。';
    advice = [
      '你的低焦虑底色让你在亲密中非常松弛迷人，可以通过延长前戏、引入香氛或新场景来轻柔放大油门信号。',
      '不需要和“一触即燃”的人攀比速度，你独有的慢燃耐力往往带来更高质量的深度体验。',
    ];
  } else {
    quadrantTitle = '高敏守护 · 慢热高刹车';
    quadrantEnglish = 'Careful Gas / High Brake · Guarded Core';
    summary = '你的安全警报系统高度发达，大脑习惯优先扫描风险、压力与信任度；只有在百分之百松弛无压的港湾里，感官才会缓缓苏醒。';
    advice = [
      '高刹车不是冷淡，而是身体极其重视安全感的证明——先解决疲惫、焦虑与信任感，比任何催情技巧都有效。',
      '尝试和伴侣建立无压力的“纯拥抱/按摩时光”，不预设必须发生什么，反而更容易自然松开刹车。',
    ];
  }

  return {
    id: `dual-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    sesScore,
    sis1Score,
    sis2Score,
    brakeScore,
    quadrantTitle,
    quadrantEnglish,
    summary,
    advice,
  };
}

// ============================================================================
// 3. DARK CHEMISTRY: Dark Triad Pull × Attachment Tension — 24 Questions
// ============================================================================

export type DarkDimId = 'game' | 'possess' | 'drama' | 'detachment';

export interface DarkChemQuestion {
  id: string;
  order: number;
  dim: DarkDimId;
  text: string;
}

export interface DarkChemReport {
  id: string;
  createdAt: string;
  dimensions: { id: DarkDimId; label: string; score: number; note: string }[];
  darkIndex: number;
  archetypeTitle: string;
  archetypeEnglish: string;
  summary: string;
  warningTip: string;
}

const DARK_DIM_META: Record<DarkDimId, { label: string; note: string }> = {
  game: { label: '情绪推拉与博弈欲', note: '享受暧昧期若即若离的智力较量与主导情绪节奏的成就感。' },
  possess: { label: '危险占有与独占欲', note: '偏爱浓烈、排他、几乎让人窒息的专注归属感。' },
  drama: { label: '戏剧张力与危险吸引', note: '相比平淡安稳，更容易被带点不可控、高反差和危险气息的人吸引。' },
  detachment: { label: '高冷抽离与防备力', note: '越是靠近越保留三分清醒理智，绝不轻易让对方看穿全部底牌。' },
};

const RAW_DARK_QS: { dim: DarkDimId; text: string }[] = [
  { dim: 'game', text: '在暧昧阶段，我其实挺享受故意晚回一会儿消息、观察对方情绪起伏的推拉过程。' },
  { dim: 'possess', text: '比起“我们彼此保持舒适距离”，我心底更迷恋“你的视线和情绪最好全围着我转”。' },
  { dim: 'drama', text: '过于老实顺从、一眼能看到底的对象很快会让我觉得乏味，带点危险感的人反而让我着迷。' },
  { dim: 'detachment', text: '就算心里已经很心动，我也能在表面维持绝对的从容镇定，绝不先暴露自己的底牌。' },

  { dim: 'game', text: '我能敏锐捕捉到伴侣的心理软肋，并且知道说哪一句话能立刻让对方心神不宁。' },
  { dim: 'possess', text: '如果看到伴侣和极具魅力的异性/同性聊得太开心，那股强烈的醋意反而会激发我的占有冲动。' },
  { dim: 'drama', text: '那种“明知道有点危险、拉扯感极强，却还是忍不住飞蛾扑火”的恋爱剧本对我极具魔力。' },
  { dim: 'detachment', text: '一旦察觉对方开始对我产生过度依赖或试图看透我，我本能会想后退半步保持神秘感。' },

  { dim: 'game', text: '在亲密关系的话语权争夺里，我更倾向于不动声色地引导对方按我的节奏走，而不是硬碰硬。' },
  { dim: 'possess', text: '我渴望成为伴侣记忆里最浓墨重彩、以后无论遇到谁都无法替代的那个“白月光或朱砂痣”。' },
  { dim: 'drama', text: '争吵或微弱冷战之后的失控拥吻与和好，往往比平时风平浪静时更让我心跳加速。' },
  { dim: 'detachment', text: '我习惯在每段感情里给自己留一条体面的退路，从不把百分之百的安全感押在别人身上。' },

  { dim: 'game', text: '我很清楚自己身上哪些特质最具杀伤力，并且会在关键时刻刻意放大它去吸引心仪对象。' },
  { dim: 'possess', text: '亲密时我喜欢反复确认“你现在只想着我”，伴侣毫无保留的偏爱是我最大的满足源。' },
  { dim: 'drama', text: '越是难以攻略、平时对所有人都冷若冰霜的人，越能激发我强烈的征服欲和好奇心。' },
  { dim: 'detachment', text: '即使刚刚经历完极其热烈的亲密夜晚，天亮后我依然能迅速切换回理智清醒的独立状态。' },

  { dim: 'game', text: '相比一开始就全盘托出真心，我觉得保留一点悬念与不可预测性，关系才会更长久迷人。' },
  { dim: 'possess', text: '我不喜欢伴侣把只属于我们之间的亲密称呼、眼神或温柔习惯分享给任何其他人。' },
  { dim: 'drama', text: '我很容易被身上带有野性、叛逆、忧郁或强大掌控气场的非传统魅力所吸引。' },
  { dim: 'detachment', text: '当别人试图用情绪勒索或过度黏腻来捆绑我时，我内心会瞬间冷掉并迅速抽身。' },

  { dim: 'game', text: '在感情里我常常是那个更擅长掌控升温速度、决定什么时候给甜头什么时候收紧的人。' },
  { dim: 'possess', text: '如果真正认定一个人，我骨子里其实藏着极深的领地意识，只是平时藏得比较体面。' },
  { dim: 'drama', text: '平淡如水的日常很难让我持续保持热情，我需要关系里时不时有强烈的心跳波动和反差感。' },
  { dim: 'detachment', text: '比起害怕失去对方，我更在意的是“在这段关系里我有没有始终保有掌控感与尊严”。' },
];

export const DARK_CHEM_QUESTIONS: DarkChemQuestion[] = RAW_DARK_QS.map((item, idx) => ({
  id: `dk${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  dim: item.dim,
  text: item.text,
}));

export function calculateDarkChemReport(
  answers: Record<string, LikertValue>
): DarkChemReport {
  const buckets: Record<DarkDimId, number[]> = {
    game: [],
    possess: [],
    drama: [],
    detachment: [],
  };
  for (const q of DARK_CHEM_QUESTIONS) {
    const v = answers[q.id];
    if (v !== undefined) buckets[q.dim].push(v);
  }
  const order: DarkDimId[] = ['game', 'possess', 'drama', 'detachment'];
  const dimensions = order.map((id) => {
    const arr = buckets[id];
    const avg = arr.length > 0 ? arr.reduce((s, n) => s + n, 0) / arr.length : 3;
    return {
      id,
      label: DARK_DIM_META[id].label,
      score: Math.round(((avg - 1) / 4) * 100),
      note: DARK_DIM_META[id].note,
    };
  });

  const darkIndex = Math.round(
    dimensions.reduce((s, d) => s + d.score, 0) / dimensions.length
  );
  const top = [...dimensions].sort((a, b) => b.score - a.score)[0];

  let archetypeTitle = '清醒博弈家 · 暗流掌控者';
  let archetypeEnglish = 'Velvet Strategist · Calculated Pull';
  let summary = '你深谙推拉与留白的艺术，表面优雅冷静，实则牢牢握着亲密关系里的情绪方向盘。';
  let warningTip = '把博弈感留作调情情趣，在真正值得托付的人面前偶尔放下计较，会让亲密更长久。';

  if (darkIndex < 38) {
    archetypeTitle = '澄澈直球派 · 零套路真心';
    archetypeEnglish = 'Clear Heart · Zero-Game Sincerity';
    summary = '你对情绪操控与危险拉扯兴致寥寥，偏爱坦荡、安全、直来直去的真诚亲密关系。';
    warningTip = '远离习惯冷热暴力或刻意吊胃口的人，你的真诚值得被同样直球的人善待。';
  } else if (top.id === 'possess') {
    archetypeTitle = '浓烈占有派 · 唯一执念者';
    archetypeEnglish = 'Crimson Possessive · All-Or-Nothing';
    summary = '你的爱意带着极高的排他浓度与领地意识，一旦动心便渴望彼此世界里只容得下对方。';
    warningTip = '将占有欲转化为亲密里的炽热偏爱，而不是日常生活里的监控与猜忌。';
  } else if (top.id === 'drama') {
    archetypeTitle = '危险美学派 · 张力上瘾者';
    archetypeEnglish = 'High-Drama Magnet · Edge Seeker';
    summary = '平淡顺从很难令你心动，你天生会被带点反差、野性、高难度与强烈情绪波动的灵魂吸引。';
    warningTip = '学会区分“健康的亲密刺激”与“消耗性的有毒关系”，用角色扮演代替现实内耗。';
  } else if (top.id === 'detachment') {
    archetypeTitle = '冰霜抽离派 · 神秘不可控';
    archetypeEnglish = 'Cool Detachment · Untouchable Aura';
    summary = '你自带一种极难被看透的冷静克制，越是不轻易交付真心，反而越让人忍不住想靠近探索。';
    warningTip = '适度向信任的伴侣展露一丝脆弱，并不会削弱你的魅力，反而会解锁更深层的连接。';
  }

  return {
    id: `dark-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    dimensions,
    darkIndex,
    archetypeTitle,
    archetypeEnglish,
    summary,
    warningTip,
  };
}
