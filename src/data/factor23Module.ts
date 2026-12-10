import type { LikertValue } from '../types/assessment';

export type FactorCode =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W';

export interface FactorMeta {
  code: FactorCode;
  name: string;
  english: string;
  category: '权力主导' | '臣服张力' | '情感审美' | '情境探索';
  summary: string;
  highNote: string;
}

export interface FactorQuestion {
  id: string;
  order: number;
  code: FactorCode;
  text: string;
  inQuickMode?: boolean;
}

export interface FactorScoreItem {
  code: FactorCode;
  name: string;
  english: string;
  category: FactorMeta['category'];
  /** Raw authentic 0 - 25 score matching classic 23-factor radar charts */
  score: number;
  level: string;
  highNote: string;
}

export interface Factor23Report {
  id: string;
  createdAt: string;
  mode: 'full69' | 'quick23';
  answeredCount: number;
  totalCount: number;
  /** Ordered A -> W */
  factors: FactorScoreItem[];
  /** Sorted highest -> lowest */
  topFactors: FactorScoreItem[];
  maxScore: number;
  headline: string;
  overview: string;
  answers: Record<string, LikertValue>;
}

export const FACTOR_LIST: FactorMeta[] = [
  {
    code: 'A',
    name: '扮演',
    english: 'Roleplay',
    category: '情境探索',
    summary: '角色代入、反差身份设定与微剧情互动带来的沉浸兴奋感。',
    highNote: '你拥有极强的剧情想象力，身份反差与沉浸式扮演能迅速将亲密氛围推向高潮。',
  },
  {
    code: 'B',
    name: '受辱',
    english: 'Humiliation Sub',
    category: '臣服张力',
    summary: '在安全约定下对言语戏谑、微羞耻感与被调侃所触发的情绪张力。',
    highNote: '在绝对信任的前提下，略带羞耻感或轻度言语戏谑的挑逗反而会放大你的感官敏感度。',
  },
  {
    code: 'C',
    name: '羞辱',
    english: 'Degradation Dom',
    category: '权力主导',
    summary: '在双方合意情境下通过直白强势的言语调侃掌握心理上风的倾向。',
    highNote: '你擅长利用精准而强势的言语刺激打破对方矜持，享受看伴侣面红耳赤的掌控感。',
  },
  {
    code: 'D',
    name: '同性',
    english: 'Same-Sex',
    category: '情感审美',
    summary: '对同性在审美悸动、情感共鸣与亲密互动层面的自然吸引倾向。',
    highNote: '你对同性具备清晰而真实的审美悸动与亲密吸引，能够细腻感知同性间的独特默契。',
  },
  {
    code: 'E',
    name: '群体',
    english: 'Group Fantasy',
    category: '情境探索',
    summary: '对多人互动氛围、超越传统一对一框架的想象好奇或开放度。',
    highNote: '你在想象或观念上对突破一对一常规框架的氛围抱有较高好奇，思维不拘一格。',
  },
  {
    code: 'F',
    name: '暴露',
    english: 'Exhibitionism',
    category: '情境探索',
    summary: '对镜面凝视、被欣赏身体美感或微带被发现刺激的氛围着迷度。',
    highNote: '被伴侣专注凝视、镜前光影或略带冒险感的私密环境，会大幅提升你的兴奋度。',
  },
  {
    code: 'G',
    name: '臣服',
    english: 'Submission',
    category: '臣服张力',
    summary: '渴望向笃定可靠的伴侣交出主导权、彻底卸下防备的深层松弛感。',
    highNote: '你享受在值得托付的人面前放下理智铠甲，把呼吸与节奏安心交给对方引领。',
  },
  {
    code: 'H',
    name: '征服',
    english: 'Conquest',
    category: '权力主导',
    summary: '一步步融化高冷防线、令伴侣彻底沉沦于自己魅力之下的成就感。',
    highNote: '你迷恋由克制到彻底缴械的征服过程，伴侣因你失神的瞬间极具吸引力。',
  },
  {
    code: 'I',
    name: '服从',
    english: 'Obedience',
    category: '臣服张力',
    summary: '在亲密互动中乐于响应伴侣清晰指令、以乖顺配合换取偏爱的倾向。',
    highNote: '明确的指令与温柔引导会让你倍感放松，在乖顺配合中获得强烈的被偏爱与满足感。',
  },
  {
    code: 'J',
    name: '控制',
    english: 'Control',
    category: '权力主导',
    summary: '喜欢全面把控前戏节奏、氛围走向与延迟满足的主宰掌控意识。',
    highNote: '你是天生的节奏掌控者，享受运筹帷幄、让整场亲密按自己心意起伏的笃定感。',
  },
  {
    code: 'K',
    name: '受虐',
    english: 'Masochism',
    category: '臣服张力',
    summary: '在安全底线内对轻度力道、抓握、轻咬或强烈感官冲击的耐受与愉悦。',
    highNote: '在双方合意与安全边界内，带有力量感的轻度痛感或强烈感官刺激能迅速点燃你。',
  },
  {
    code: 'L',
    name: '虐待',
    english: 'Sadism',
    category: '权力主导',
    summary: '在合意前提下通过可控力道、轻度拍打或强烈感官施予观察对方反应的倾向。',
    highNote: '在严格遵守安全词的前提下，你对施加可控力道与观察伴侣强烈感官反馈充满兴致。',
  },
  {
    code: 'M',
    name: '占有',
    english: 'Possessiveness',
    category: '情感审美',
    summary: '对强烈排他感、留痕印记以及“此刻只属于彼此”的浓烈独占欲。',
    highNote: '你的爱意与欲望带着鲜明的排他浓度，迷恋彼此世界里只容得下对方的炽热归属。',
  },
  {
    code: 'N',
    name: '纯爱',
    english: 'Pure Love',
    category: '情感审美',
    summary: '深情凝视、灵魂共鸣、温柔长吻与真挚爱意作为最高催情剂的纯粹底色。',
    highNote: '真挚的爱意与双向奔赴是你最核心的情感开关，有爱的亲密才真正让你动容。',
  },
  {
    code: 'O',
    name: 'NTR',
    english: 'Taboo Tension',
    category: '情境探索',
    summary: '对禁忌叙事、微嫉妒情绪或带有背德反差张力的纯幻想题材好奇度。',
    highNote: '在纯虚构想象层面，带有嫉妒张力或反差冲突的戏剧化题材更容易拨动你的情绪神经。',
  },
  {
    code: 'P',
    name: '窥探',
    english: 'Voyeurism',
    category: '情境探索',
    summary: '极高的视觉审美与观察癖好，迷恋伴侣不经意流露的私密神态与光影画面。',
    highNote: '你拥有极敏锐的视觉雷达，伴侣情动时的微表情、暗光剪影与私密细节极具杀伤力。',
  },
  {
    code: 'Q',
    name: '保护',
    english: 'Protection',
    category: '情感审美',
    summary: '强烈的守护欲、事后温柔安抚（Aftercare）以及替伴侣兜底的宠溺本能。',
    highNote: '你在亲密中自带温暖而坚实的守护气场，极擅长在激情前后细心安抚、护短兜底。',
  },
  {
    code: 'R',
    name: '叛逆',
    english: 'Brat / Rebellion',
    category: '臣服张力',
    summary: '嘴硬心软、故意唱反调试探底线，期待伴侣强势“治服”的俏皮反差。',
    highNote: '你带有迷人的 Brat 傲娇特质，越是心动越爱用轻挑衅拉扯，等待对方把你稳稳按住。',
  },
  {
    code: 'S',
    name: '开放',
    english: 'Openness',
    category: '情境探索',
    summary: '对新鲜情趣玩法、多元观念与打破陈旧亲密模板的包容探索心态。',
    highNote: '你的亲密观念开阔而坦荡，不羞于探讨欲望，愿意与伴侣共同解锁新鲜体验。',
  },
  {
    code: 'T',
    name: '被迫',
    english: 'Passive CNC',
    category: '臣服张力',
    summary: '在绝对安全合意前提下，对“无力抗拒、被强势推倒”类戏剧幻想的心动度。',
    highNote: '在伴侣绝对安全且合意的情境扮演里，“略带抗拒却被强势包裹”的反差感很能激发你。',
  },
  {
    code: 'U',
    name: '强迫',
    english: 'Active CNC',
    category: '权力主导',
    summary: '在合意扮演框架内，对展现霸道压迫感与不容置疑攻势的戏剧张力偏好。',
    highNote: '在双方明确约定安全词的角色互动中，你偏爱展现不容置疑的霸道气场与强势节奏。',
  },
  {
    code: 'V',
    name: '跨性',
    english: 'Cross-Gender',
    category: '情感审美',
    summary: '对中性气质、跨性别美学、反串穿搭或打破刻板性别表达的欣赏与幻想。',
    highNote: '你对超越传统二元框架的中性气质、跨性别反差或自由性别表达有着独特的审美吸引。',
  },
  {
    code: 'W',
    name: '恋物',
    english: 'Fetishism',
    category: '情境探索',
    summary: '对特定材质（丝绸、蕾丝、皮革）、香氛、声线或身体局部细节的强烈着迷。',
    highNote: '特定衣料质感、锁骨/指节等局部细节或专属气味，往往能瞬间击中你的感官开关。',
  },
];

/**
 * 69 题完整题库（精确 23 因子 × 3 题 = 69 题）
 * 按 3 轮交错编排（每轮覆盖 A-W 各 1 题），第一轮 23 题构成快速体验版
 * 所有题目严格基于成年人自愿、安全、知情同意（SSC）心理幻想与亲密互动语境
 */
const RAW_QUESTION_BANK: { code: FactorCode; text: string }[] = [
  // Round 1 (1 - 23) — Quick 23 Mode
  { code: 'A', text: '在亲密氛围中，和伴侣玩一点身份反差（如陌生人邂逅、上下级）的角色扮演会让我格外入戏。' },
  { code: 'B', text: '在彼此充分信任且合意的前提下，伴侣带有轻微戏谑或羞赧感的挑逗言语反而会让我心跳加速。' },
  { code: 'C', text: '亲密时用直白、略带强势调侃的语气逗弄伴侣，看着对方害羞又无法反驳的样子让我很有兴致。' },
  { code: 'D', text: '面对富有魅力的同性时，我曾真实感受到超出普通友谊的心动、占有欲或身体靠近的渴望。' },
  { code: 'E', text: '在私密幻想或文艺作品中，超越传统一对一框架的多人张力氛围偶尔会引起我的好奇。' },
  { code: 'F', text: '在落地窗微暗夜景、镜子前或略有“被欣赏感”的私密空间里亲密，会让我比在全黑卧室里更兴奋。' },
  { code: 'G', text: '面对让我无比安心和欣赏的伴侣，彻底交出掌控权、在对方怀里卸下所有防备会让我极度松弛沉溺。' },
  { code: 'H', text: '我非常享受一步步融化伴侣的克制防线，最终让对方在我面前彻底缴械、失神沉沦的征服感。' },
  { code: 'I', text: '在亲密互动中，不需要自己费心思考，只需乖顺地听从伴侣轻柔或笃定的指令，会让我格外愉悦。' },
  { code: 'J', text: '我喜欢牢牢掌握整场亲密的节奏快慢，决定什么时候靠近、什么时候故意停顿制造悬念。' },
  { code: 'K', text: '在安全底线之内，亲密时带有一点点抓握力道、轻咬或轻微痛感的强烈刺激，反而更能点燃我的感官。' },
  { code: 'L', text: '在双方合意且有安全词保护的前提下，施加一点可控力道并观察伴侣战栗反应的体验让我着迷。' },
  { code: 'M', text: '我迷恋亲密关系里浓烈的排他占有欲，希望伴侣的目光、呼吸与情动瞬间只完完全全属于我。' },
  { code: 'N', text: '对我而言，深情对视、十指紧扣与发自内心的爱意流动，永远是比任何花哨技巧都更动人的底色。' },
  { code: 'O', text: '在纯虚构的故事或幻想层面，带有嫉妒拉扯、背德感或禁忌情绪冲突的情节偶尔会拨动我的神经。' },
  { code: 'P', text: '在昏暗暖光下静静端详伴侣的线条、情动微表情或不经意流露的私密瞬间，对我有着极强视觉诱惑。' },
  { code: 'Q', text: '我在亲密前后有着很强的保护欲，特别享受替伴侣兜底、细心安抚拥抱（Aftercare）的温柔时刻。' },
  { code: 'R', text: '即使内心早就动摇了，我也喜欢故意嘴硬、小小唱反调或轻推一下，暗暗期待对方更强势地拉回我。' },
  { code: 'S', text: '我愿意以坦荡好奇的心态和伴侣探讨各种新鲜玩法与私密幻想，不喜欢被陈旧保守的观念束缚。' },
  { code: 'T', text: '在伴侣绝对安全且合意的情境互动中，带有“半推半就、被霸道包裹”反差感的氛围很能击中我。' },
  { code: 'U', text: '在双方明确知情同意的角色游戏里，展现不容置疑的霸道气场与强势压迫感会让我觉得极具张力。' },
  { code: 'V', text: '相比刻板的传统性别气质，中性美、反串穿搭或打破性别边界的独特魅力同样很容易令我心动。' },
  { code: 'W', text: '丝绸、蕾丝、皮革等特定材质，或是锁骨、指节、声线、专属香氛等细节，能瞬间触发我的感官开关。' },

  // Round 2 (24 - 46)
  { code: 'A', text: '如果伴侣提前换上契合剧情的穿搭并进入特定身份语气，我的投入度与新鲜感会瞬间翻倍。' },
  { code: 'B', text: '在私密约定里，被伴侣用略带居高临下的俏皮语气点破我的渴望，会让我又羞赧又沉溺。' },
  { code: 'C', text: '我擅长用带有一点压迫感和精准直白的语言打破伴侣的镇定，享受看对方一点点脸红软化的过程。' },
  { code: 'D', text: '如果在毫无社会压力的理想环境下，我很容易想象自己与极具魅力的同性建立深入的亲密联结。' },
  { code: 'E', text: '对于成人之间完全自愿且透明的多元关系或集体浪漫氛围，我在观念上比身边大多数人更加宽容好奇。' },
  { code: 'F', text: '我希望伴侣毫不掩饰地用灼热目光欣赏我的身体，甚至喜欢穿一点若隐若现的私密穿搭去撩拨对方。' },
  { code: 'G', text: '当伴侣用笃定而温柔的语气告诉我“今晚什么都不用想，全部交给我”时，我会产生强烈的臣服冲动。' },
  { code: 'H', text: '越是平时高冷独立、难以靠近的人，越能激发我想要一点点攻略并在私密时刻彻底占有对方心神的欲望。' },
  { code: 'I', text: '在亲密氛围里被伴侣温柔夸奖“真乖”，或因为配合完成对方的小要求而被偏爱，会让我无比满足。' },
  { code: 'J', text: '如果在亲密互动中完全失去主导权、只能被动跟随别人安排，我很快会按捺不住想要反客为主。' },
  { code: 'K', text: '手腕被轻柔束缚或颈侧被轻轻咬住时那种微微失控、带着一点酥麻痛感的拉扯，比单纯轻抚更令我难忘。' },
  { code: 'L', text: '看到伴侣在我可控的力道、轻度束缚或延迟挑逗下发出压抑的低喘，会给我带来强烈的兴奋感。' },
  { code: 'M', text: '在隐秘位置留下短暂的吻痕，或在情动最深处听见伴侣一遍遍只呼唤我的名字，会让我极其着迷。' },
  { code: 'N', text: '如果缺乏真实的情感羁绊与精神共鸣，单纯的感官刺激很难让我真正满足，甚至会让我觉得空落落。' },
  { code: 'O', text: '有时候带有一点点微妙醋意或危机感的占有情绪，反而会意外点燃我更强烈的亲密热情。' },
  { code: 'P', text: '相比闭上眼睛纯靠触觉，我更喜欢睁着眼睛认真捕捉伴侣的眼神变化、呼吸起伏和每一帧画面质感。' },
  { code: 'Q', text: '比起自己被照顾，我更享受在亲密关系里扮演那个稳重可靠、替对方挡风遮雨并细心温存的守护者。' },
  { code: 'R', text: '在暧昧推拉时，我常常享受故意不乖、挑衅伴侣耐心，看对方笑着把我按进怀里“惩罚”的小剧场。' },
  { code: 'S', text: '我对香氛精油、眼罩丝带或高颜值感官助兴小物抱有开放好感，乐意不断刷新两个人的体验清单。' },
  { code: 'T', text: '在完全信任伴侣的前提下，想象自己被突然拉进怀里、几乎来不及反应就被深深吻住的画面会让我脸红心跳。' },
  { code: 'U', text: '在伴侣默许且期待的氛围里，强势掌控对方双手、用极具侵略性的专注姿态主导整场互动非常迷人。' },
  { code: 'V', text: '在幻想或审美体验里，我对柔和阴柔的男性气质或飒爽凌厉的女性气质都有着很高的欣赏度。' },
  { code: 'W', text: '我对伴侣身上某一个特定部位（如修长手指、脚踝、锁骨或低沉嗓音）有着远超常人的偏爱与迷恋。' },

  // Round 3 (47 - 69)
  { code: 'A', text: '我觉得偶尔跳出日常真实的自己，在私密空间里短暂演一场只属于两个人的电影，是最好的保鲜剂。' },
  { code: 'B', text: '在伴侣温柔兜底的前提下，适度的“被逗弄到不好意思”反而能帮我卸下平日里太端着的包袱。' },
  { code: 'C', text: '在合意的情趣互动里，我喜欢用带着微弱居高临下感的耳语去试探伴侣的羞耻阈值与反应。' },
  { code: 'D', text: '回看自己的审美与情感记忆，同性身上某些细腻迷人的特质曾不止一次令我产生怦然心动的感觉。' },
  { code: 'E', text: '在想象充满张力的浪漫派对或微醺夜场氛围时，热闹而暧昧的多人感官气息并不会让我排斥。' },
  { code: 'F', text: '在确保绝对隐私安全的前提下，和伴侣留下带有高级光影美感的私密影像或镜前瞬间，会让我很有兴致。' },
  { code: 'G', text: '日常生活中我越是独立清醒，在最亲密的夜晚就越渴望向深爱的人彻底示弱、交出全部控制权。' },
  { code: 'H', text: '我迷恋伴侣眼神从克制理智一点点变得迷离依赖的瞬间，那会给我带来无与伦比的掌控与征服满足。' },
  { code: 'I', text: '当伴侣明确说出希望我穿什么、做什么或保持什么姿态时，那种被清晰指引的服从感很吸引我。' },
  { code: 'J', text: '无论是约会氛围、香氛歌单还是亲密互动的每一个转折点，由我暗中编排主导都会让我感到游刃有余。' },
  { code: 'K', text: '在绝对安心的关系里，带有一点微痛、紧束或冰火温差的高浓度感官冲击，能让我瞬间忘记所有杂念。' },
  { code: 'L', text: '在充分尊重伴侣边界的前提下，我偏好带有力量张力、轻微拍打或强节奏掌控的互动方式，而非一味轻柔。' },
  { code: 'M', text: '只要真正动心，我在亲密关系里就会流露出鲜明的领地意识，格外看重彼此之间独一无二的专属感。' },
  { code: 'N', text: '清晨醒来相拥而眠的余温、深夜安静牵手的默契，以及绵长温柔的深吻，是我心中最顶级的亲密画面。' },
  { code: 'O', text: '相比四平八稳的叙事，带有强烈禁忌拉扯、情感试探或反差张力的成人故事更能吸引我的注意力。' },
  { code: 'P', text: '在私密氛围里，看着伴侣换衣的背影、微光下起伏的锁骨或专注凝视镜头时的神态，会让我瞬间上头。' },
  { code: 'Q', text: '只要看到伴侣露出一丝脆弱或依赖的神情，我心底就会涌起强烈的怜惜与守护冲动，想把一切温柔都给对方。' },
  { code: 'R', text: '完全乖顺听话对我来说偶尔有点平淡，加一点你追我躲、挑衅反抗再被温柔治服的拉扯才最带感。' },
  { code: 'S', text: '我认为成年人的亲密探索只要建立在安全与自愿之上，就完全可以大胆突破常规，不必给自己设限。' },
  { code: 'T', text: '在明确彼此相爱且合意的角色戏码里，“明明想顺从却假装逃开、最后被稳稳捕获”的情节格外迷人。' },
  { code: 'U', text: '当伴侣用充满期待的眼神挑衅我时，我非常享受用果断霸道的方式立刻终结试探、全面接管局势。' },
  { code: 'V', text: '我曾想象过跨越自身固有性别角色去体验亲密互动，或被具有鲜明性别反差魅力的人深深吸引。' },
  { code: 'W', text: '特定的丝袜、衬衫、领带、项圈饰品或淡淡的木质/玫瑰体香，常常能成为点燃我整晚兴致的秘密钥匙。' },
];

export const FACTOR23_QUESTIONS: FactorQuestion[] = RAW_QUESTION_BANK.map((item, idx) => ({
  id: `f${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  code: item.code,
  text: item.text,
  inQuickMode: idx < 23,
}));

export function getFactor23Questions(mode: 'full69' | 'quick23'): FactorQuestion[] {
  if (mode === 'quick23') {
    return FACTOR23_QUESTIONS.filter((q) => q.inQuickMode);
  }
  return FACTOR23_QUESTIONS;
}

function getScoreLevel(score: number): string {
  if (score >= 20) return '极强';
  if (score >= 15) return '显著';
  if (score >= 10) return '中等';
  if (score >= 5) return '微弱';
  return '极低';
}

export function calculateFactor23Report(
  mode: 'full69' | 'quick23',
  answers: Record<string, LikertValue>
): Factor23Report {
  const qs = getFactor23Questions(mode);
  const buckets: Record<FactorCode, number[]> = {} as Record<FactorCode, number[]>;
  FACTOR_LIST.forEach((f) => {
    buckets[f.code] = [];
  });

  let answeredCount = 0;
  for (const q of qs) {
    const val = answers[q.id];
    if (val !== undefined) {
      answeredCount += 1;
      buckets[q.code].push(val);
    }
  }

  const factors: FactorScoreItem[] = FACTOR_LIST.map((meta) => {
    const vals = buckets[meta.code];
    // Map Likert 1..5 average onto authentic 0..25 integer scale
    const avg = vals.length > 0 ? vals.reduce((s, n) => s + n, 0) / vals.length : 1;
    const score = Math.round(((avg - 1) / 4) * 25);
    return {
      code: meta.code,
      name: meta.name,
      english: meta.english,
      category: meta.category,
      score,
      level: getScoreLevel(score),
      highNote: meta.highNote,
    };
  });

  const topFactors = [...factors].sort((a, b) => b.score - a.score);
  const maxScore = topFactors[0]?.score ?? 0;
  const minScore = topFactors[topFactors.length - 1]?.score ?? 0;
  const top1 = topFactors[0];
  const top2 = topFactors[1];
  const top3 = topFactors[2];

  let headline = `核心显性因子：${top1.code}·${top1.name}（${top1.score}） / ${top2.code}·${top2.name}（${top2.score}）`;
  let overview = `在 A–W 共 23 项性心理因子中，你的星芒峰值清晰指向「${top1.name} (${top1.score}分)」、「${top2.name} (${top2.score}分)」与「${top3.name} (${top3.score}分)」。${top1.highNote}`;

  if (maxScore === 0) {
    headline = '全因子静默 · 零显性触发（0 / 25）';
    overview =
      '在本次作答中，你的全部 23 项性心理因子均为 0 分，说明你当前对所列情境保持极度克制、偏好极致平淡，或正处于澄明低欲状态。';
  } else if (maxScore === minScore) {
    headline = `全因子均衡分布（全部 ${maxScore} 分）`;
    overview =
      '你的 23 项性心理因子得分完全一致，呈现出无明显偏向的均衡轮廓；如果想更精准地看见自己的独特星芒，建议重新作答时尽量拉开“符合”与“不符合”的区分度。';
  }

  return {
    id: `f23-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    mode,
    answeredCount,
    totalCount: qs.length,
    factors,
    topFactors,
    maxScore,
    headline,
    overview,
    answers: { ...answers },
  };
}
