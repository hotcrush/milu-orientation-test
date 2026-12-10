export type PurityCategory =
  | 'flirt'
  | 'sensory'
  | 'scene'
  | 'power'
  | 'toys'
  | 'confession';

export interface PurityItem {
  id: string;
  order: number;
  category: PurityCategory;
  text: string;
}

export interface PurityReport {
  id: string;
  createdAt: string;
  checkedCount: number;
  totalCount: number;
  /** 100 = 0 checked (most pure), 0 = all 60 checked (wildest) */
  purityScore: number;
  boldnessScore: number;
  tierTitle: string;
  tierEnglish: string;
  summary: string;
  categoryStats: {
    category: PurityCategory;
    label: string;
    checked: number;
    total: number;
    percent: number;
  }[];
  checkedIds: string[];
}

export type DeckHeat = 'warm' | 'spicy' | 'wild';

export interface SpicyDeckCard {
  id: string;
  heat: DeckHeat;
  type: 'truth' | 'dare';
  title: string;
  prompt: string;
}

export const PURITY_CATEGORY_META: Record<PurityCategory, { label: string; english: string }> = {
  flirt: { label: '暧昧与直球', english: 'Flirt & Chemistry' },
  sensory: { label: '感官与痕迹', english: 'Sensory & Marks' },
  scene: { label: '空间与场景', english: 'Bold Settings' },
  power: { label: '掌控与扮演', english: 'Power & Roleplay' },
  toys: { label: '影像与助兴', english: 'Media & Props' },
  confession: { label: '关系与坦白', english: 'Unfiltered Truths' },
};

export const PURITY_CATEGORY_ORDER: PurityCategory[] = [
  'flirt',
  'sensory',
  'scene',
  'power',
  'toys',
  'confession',
];

/**
 * PRO+ 18+ 成人体验纯洁度清单（60 题 · 6 分类 × 10 题）
 * 直球、高张力、成年人自愿合意语境，适合 X / 海外平台双语晒分
 */
const RAW_PURITY_ITEMS: { category: PurityCategory; text: string }[] = [
  // 1. Flirt & Chemistry (10)
  { category: 'flirt', text: '在认识不到 24 小时的人身上产生过极强烈的身体吸引并接过吻' },
  { category: 'flirt', text: '在白天工作或上课间隙，和对象互发过让人脸红心跳的直白调情消息' },
  { category: 'flirt', text: '因为对方的声音、气味或某个不经意的眼神，瞬间决定想和 TA 回家' },
  { category: 'flirt', text: '在微醺状态下主动跨出第一步，直接吻住一直暧昧拉扯的人' },
  { category: 'flirt', text: '曾经在电梯、走廊或电影院后排等隐蔽角落和对象偷吻过' },
  { category: 'flirt', text: '和某人保持过“不谈未来、只享受当下化学反应”的成年人默契关系' },
  { category: 'flirt', text: '在聚会人群中偷偷和对象在桌下牵手、碰膝盖或交换只有两人懂的眼神' },
  { category: 'flirt', text: '仅仅因为极度合拍的亲密体验，对原本没打算恋爱的人动过心' },
  { category: 'flirt', text: '经历过一整晚几乎没怎么睡觉、断断续续缠绵到天亮的夜晚' },
  { category: 'flirt', text: '在结束约会道别前，因为舍不得分开而临时改签或决定留宿过夜' },

  // 2. Sensory & Marks (10)
  { category: 'sensory', text: '在全开灯或清晰明亮的光线下亲密，毫无遮掩地注视彼此的反应' },
  { category: 'sensory', text: '在对方锁骨、颈侧或隐秘位置故意留下过清晰的吻痕或轻咬印记' },
  { category: 'sensory', text: '在亲密过程中对伴侣说过非常直白大胆、平时绝不会出口的情话' },
  { category: 'sensory', text: '在镜子前亲密，享受直接看见彼此表情、线条与贴合画面的视觉刺激' },
  { category: 'sensory', text: '尝试过用冰块、热毛巾或温差香氛精油制造肌肤战栗反差' },
  { category: 'sensory', text: '体验过单纯靠拉长 30 分钟以上的前戏与挑逗，就彻底情绪失控' },
  { category: 'sensory', text: '对伴侣的喘息声、耳边气声或失神时的低唤有着极强的听觉上头感' },
  { category: 'sensory', text: '在亲密时喜欢被伴侣用力拥紧、抓握或带有轻微力道感的肢体拉扯' },
  { category: 'sensory', text: '因为对方的专属香水、衬衫领口或丝绸质感，瞬间触发强烈亲密冲动' },
  { category: 'sensory', text: '曾为了一次高质量的亲密夜晚，专门提前准备歌单、香氛和身体护理' },

  // 3. Bold Settings (10)
  { category: 'scene', text: '在高层酒店落地窗边（拉开窗帘看城市夜景）体验过心跳加速的亲密' },
  { category: 'scene', text: '在深夜停在隐蔽处的私家车内和伴侣有过难忘的亲密互动' },
  { category: 'scene', text: '在淋浴间、浴缸或温泉私汤的氤氲水雾里与伴侣贴身缠绵过' },
  { category: 'scene', text: '在隔壁房间还有室友或朋友的安静夜晚，刻意压低声音完成亲密互动' },
  { category: 'scene', text: '专门为了换个新鲜环境，在同一座城市单独开过一晚精品设计酒店' },
  { category: 'scene', text: '在沙发、书桌、厨房台面或卧室以外的居家空间里发生过亲密关系' },
  { category: 'scene', text: '在旅行途中或陌生城市的夜晚，体验过比平时更加放肆大胆的状态' },
  { category: 'scene', text: '在清晨醒来半梦半醒、阳光透进窗帘时开启过慵懒缓慢的晨间亲密' },
  { category: 'scene', text: '在露台、海边隐蔽处或户外私密营地帐篷里有过大胆贴近的经历' },
  { category: 'scene', text: '曾在出门约会前临时起意，结果因为迟迟出不了门而推迟了原定行程' },

  // 4. Power & Roleplay (10)
  { category: 'power', text: '在伴侣同意下，用丝带、领带或眼罩尝试过轻度束缚或蒙眼感官放大' },
  { category: 'power', text: '在亲密互动中主动主导全场节奏，并享受伴侣完全听从自己指令的快感' },
  { category: 'power', text: '彻底交出主动权，闭上眼睛把呼吸与节奏全权交给伴侣掌控与引领' },
  { category: 'power', text: '在亲密前故意吊对方胃口、延迟满足，直到对方软下语气求饶' },
  { category: 'power', text: '和伴侣玩过“假装互不相识在酒吧搭讪”或特定反差身份的角色扮演' },
  { category: 'power', text: '在双方合意的前提下，体验过轻度拍打、压制或霸道包裹的力量张力' },
  { category: 'power', text: '被伴侣用夸奖（Praise）或带着微羞耻感的戏谑语言成功点燃过兴致' },
  { category: 'power', text: '在同一段亲密关系里，既当过强势的主导方，也彻底体验过顺从的被动方' },
  { category: 'power', text: '和伴侣认真约定过专属的“安全词”与红黄绿边界信号' },
  { category: 'power', text: '平时在职场或社交场合极其高冷理智，在私密空间却完全判若两人' },

  // 5. Media & Props (10)
  { category: 'toys', text: '和伴侣一起逛过或在线挑选过成人情趣小物、助兴玩具或情趣穿搭' },
  { category: 'toys', text: '在双人亲密互动中实际引入过震动小物、羽毛拂尘或温感润滑等道具' },
  { category: 'toys', text: '为伴侣专门穿过平时绝不会穿出门的蕾丝、丝绸或高反差风格私密睡衣' },
  { category: 'toys', text: '在确保绝对隐私加密的前提下，拍过或保存过仅两人可见的氛围私密照' },
  { category: 'toys', text: '和伴侣在异地期间通过语音或视频通话完成过升温互动与互相陪伴' },
  { category: 'toys', text: '和伴侣并肩观看过成人浪漫电影或高张力艺术片，并顺势点燃整晚气氛' },
  { category: 'toys', text: '给伴侣发过带着强烈暗示、若隐若现的对镜自拍或局部细节照片' },
  { category: 'toys', text: '和伴侣共同写过或勾选过一份“私密愿望清单”，并逐项打卡兑现' },
  { category: 'toys', text: '在独处时非常坦然地了解自己的敏感点与节奏，不对此感到任何羞耻' },
  { category: 'toys', text: '尝试过用蓝牙远程或定时互动类情趣小物给约会增添隐秘心跳感' },

  // 6. Unfiltered Truths (10)
  { category: 'confession', text: '曾向伴侣毫无保留地坦白过一个自己藏了很久的小众亲密幻想' },
  { category: 'confession', text: '大方直接地在亲密过程中指导伴侣“慢一点 / 重一点 / 就是这里”' },
  { category: 'confession', text: '曾经在脑海里认真幻想过一个现实中绝对不可能发展关系的禁忌对象' },
  { category: 'confession', text: '对同性或非二元性别的魅力产生过真实的心动、审美冲动或亲密幻想' },
  { category: 'confession', text: '在某段关系里，发现性契合度对长期幸福感的影响远比自己想象中更重要' },
  { category: 'confession', text: '和极度信任的闺蜜或好友毫无忌讳地深度复盘过各自的亲密偏好与体验' },
  { category: 'confession', text: '在完全坦诚沟通的前提下，探讨过开放式关系或多元亲密边界的可能性' },
  { category: 'confession', text: '亲密结束后非常看重事后温存（Aftercare），会主动要求对方紧紧抱住自己' },
  { category: 'confession', text: '明确拒绝过一次自己内心其实不够舒服或没准备好的亲密要求，守住了底线' },
  { category: 'confession', text: '此刻回看这份清单，心里已经悄悄浮现了至少 3 件接下来很想立刻尝试的事' },
];

export const SPICY_PURITY_ITEMS: PurityItem[] = RAW_PURITY_ITEMS.map((item, idx) => ({
  id: `sp${String(idx + 1).padStart(2, '0')}`,
  order: idx + 1,
  category: item.category,
  text: item.text,
}));

export function calculatePurityReport(checkedIds: string[]): PurityReport {
  const checkedSet = new Set(checkedIds);
  const totalCount = SPICY_PURITY_ITEMS.length;
  const checkedCount = SPICY_PURITY_ITEMS.filter((i) => checkedSet.has(i.id)).length;
  const purityScore = Math.round(((totalCount - checkedCount) / totalCount) * 100);
  const boldnessScore = 100 - purityScore;

  const categoryStats = PURITY_CATEGORY_ORDER.map((cat) => {
    const items = SPICY_PURITY_ITEMS.filter((i) => i.category === cat);
    const checked = items.filter((i) => checkedSet.has(i.id)).length;
    return {
      category: cat,
      label: PURITY_CATEGORY_META[cat].label,
      checked,
      total: items.length,
      percent: Math.round((checked / items.length) * 100),
    };
  });

  let tierTitle: string;
  let tierEnglish: string;
  let summary: string;

  if (purityScore >= 88) {
    tierTitle = '纯白初雪 · 极致留白';
    tierEnglish = 'Pure Frost · Untouched Calm';
    summary = '你的亲密履历极其干净克制，对亲密关系抱有很高的纯粹门槛，大部分冒险仍停留在安静的想象世界。';
  } else if (purityScore >= 72) {
    tierTitle = '晨雾慢热 · 优雅试探';
    tierEnglish = 'Velvet Tease · Gentle Curiosity';
    summary = '你保留着温柔而克制的底色，只对极少数真正信任的人敞开过边界，内心藏着尚未被完全点燃的好奇。';
  } else if (purityScore >= 55) {
    tierTitle = '反差微甜 · 进退自如';
    tierEnglish = 'Dual Contrast · Balanced Tension';
    summary = '表面得体清醒，实则懂分寸也懂情调——你已经解锁了不少高质感亲密体验，既享受浪漫也不排斥新鲜刺激。';
  } else if (purityScore >= 38) {
    tierTitle = '感官收藏家 · 懂欲懂爱';
    tierEnglish = 'Sensory Collector · Bold & Fluent';
    summary = '你对自己的身体与感官开关非常坦荡熟练，懂得如何制造氛围、拿捏推拉，也敢于和伴侣共同探索进阶玩法。';
  } else if (purityScore >= 20) {
    tierTitle = '高能张力派 · 无惧边界';
    tierEnglish = 'High-Voltage Player · Unfiltered';
    summary = '极高的体验浓度与大胆探索欲！从空间张力、权力角色到感官道具，你几乎把成年人合意亲密的乐趣玩出了电影感。';
  } else {
    tierTitle = '无界传说 · 终极玩家';
    tierEnglish = 'Unbound Legend · Off The Charts';
    summary = '榜单罕见的顶级老司机区间——坦荡、炽热、毫无无谓羞耻感，你是真正把亲密体验活成自由艺术的人。';
  }

  return {
    id: `purity-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
    checkedCount,
    totalCount,
    purityScore,
    boldnessScore,
    tierTitle,
    tierEnglish,
    summary,
    categoryStats,
    checkedIds: Array.from(checkedSet),
  };
}

/**
 * PRO+ 45 张双人高能真心话 / 亲密指令抽卡（微辣 15 + 辛辣 15 + 高能 15）
 * 全程基于成年人自愿合意，内置安全跳过机制
 */
export const SPICY_DECK_CARDS: SpicyDeckCard[] = [
  // ---- WARM (15) ----
  { id: 'dw01', heat: 'warm', type: 'truth', title: '第一次心动瞬间', prompt: '诚实说出：你第一次对我产生“好想吻下去”的念头，具体是在哪一秒？' },
  { id: 'dw02', heat: 'warm', type: 'dare', title: '60 秒静音对视', prompt: '两人面对面贴近到不足一拳的距离，不许笑也不许说话，安静直视对方双眸整整 60 秒。' },
  { id: 'dw03', heat: 'warm', type: 'truth', title: '最致命的身体细节', prompt: '在我身上，哪一个局部细节（锁骨、声线、手指、气味或眼神）最容易让你瞬间走神？' },
  { id: 'dw04', heat: 'warm', type: 'dare', title: '耳畔气声夸奖', prompt: '唇瓣贴近对方耳廓（但不许碰到），用最低沉的气声连续说出 3 句让人脸红的赞美。' },
  { id: 'dw05', heat: 'warm', type: 'truth', title: '白天的小走神', prompt: '最近一周里，你有没有在工作或独处时突然闪过关于我的暧昧画面？具体是什么？' },
  { id: 'dw06', heat: 'warm', type: 'dare', title: '指尖描摹轮廓', prompt: '对方闭上眼睛，你用一根手指极慢地描摹 TA 的眉骨、鼻梁、唇峰直到锁骨，持续 30 秒。' },
  { id: 'dw07', heat: 'warm', type: 'truth', title: '最喜欢的接吻节奏', prompt: '直白描述一次你最怀念或最想体验的接吻方式：地点、灯光、力度和节奏。' },
  { id: 'dw08', heat: 'warm', type: 'dare', title: '十指紧扣拥抱', prompt: '从背后环抱对方，下巴轻搭在 TA 肩窝处，感受彼此呼吸同步整整 45 秒。' },
  { id: 'dw09', heat: 'warm', type: 'truth', title: '如果只剩今晚', prompt: '如果今晚必须选一首背景音乐和一种光线来定调，你会怎么安排我们的夜晚？' },
  { id: 'dw10', heat: 'warm', type: 'dare', title: '锁骨落吻', prompt: '由你挑选对方除了嘴唇以外最想吻的一个位置，认真停留 10 秒钟。' },
  { id: 'dw11', heat: 'warm', type: 'truth', title: '最容易软化的时刻', prompt: '我做什么小动作或用什么语气说话时，你最容易瞬间卸下防备？' },
  { id: 'dw12', heat: 'warm', type: 'dare', title: '温度测试', prompt: '先喝一口冰水或温水，然后立刻给对方一个带着温度反差的轻吻。' },
  { id: 'dw13', heat: 'warm', type: 'truth', title: '穿搭私心', prompt: '如果让你替我挑一套只在房间里穿给你看的衣服，你会选什么风格和材质？' },
  { id: 'dw14', heat: 'warm', type: 'dare', title: '手机备忘录暗号', prompt: '现在拿出手机，给对方发一条只有两句话、明天白天看到还会脸红的私密预告。' },
  { id: 'dw15', heat: 'warm', type: 'truth', title: '最爱的温存方式', prompt: '激情退去之后，你最希望我怎么抱你、或者在你耳边说些什么？' },

  // ---- SPICY (15) ----
  { id: 'ds01', heat: 'spicy', type: 'truth', title: '从未说出口的幻想', prompt: '坦白一个你曾经在脑海里浮现过、但之前一直不好意思告诉我具体细节的亲密幻想。' },
  { id: 'ds02', heat: 'spicy', type: 'dare', title: '30 秒主导接管', prompt: '接下来 30 秒由你完全主导：轻轻托住对方下巴或扣住手腕，按你最喜欢的节奏吻下去。' },
  { id: 'ds03', heat: 'spicy', type: 'truth', title: '最敏感的开关', prompt: '不许含糊带过：告诉我你全身最敏感、一碰就容易呼吸变乱的两个具体部位。' },
  { id: 'ds04', heat: 'spicy', type: 'dare', title: '延迟满足游戏', prompt: '慢慢靠近对方的唇，在只差一毫米的地方故意停住 10 秒，直到对方主动开口或先亲上来。' },
  { id: 'ds05', heat: 'spicy', type: 'truth', title: '主导还是臣服', prompt: '就今晚此刻的心情而言，你更想把主动权交给我全权安排，还是更想压制我主导节奏？' },
  { id: 'ds06', heat: 'spicy', type: 'dare', title: '蒙眼听觉放大', prompt: '让对方闭眼（或轻遮视线），你只用呼吸、发丝或指腹轻触 TA 的耳后与颈侧 30 秒，不许 TA 动。' },
  { id: 'ds07', heat: 'spicy', type: 'truth', title: '最想解锁的新场景', prompt: '除了卧室的床以外，说出两个你最想和我一起解锁的亲密地点或空间。' },
  { id: 'ds08', heat: 'spicy', type: 'dare', title: '直白低语挑战', prompt: '靠在对方耳边，用极其坦白、不加修饰的句子说出“今晚我最想对你做的一件事”。' },
  { id: 'ds09', heat: 'spicy', type: 'truth', title: '最上头的反差感', prompt: '在你眼里，我平时最克制理智的一面和私密时刻最大的反差是什么？' },
  { id: 'ds10', heat: 'spicy', type: 'dare', title: '颈侧轻咬留印', prompt: '在对方同意的一个隐蔽位置轻轻咬住 3 秒再温柔吻平，感受对方的呼吸变化。' },
  { id: 'ds11', heat: 'spicy', type: 'truth', title: '言语刺激偏好', prompt: '亲密时你更容易被“温柔夸奖（真乖/好喜欢你）”点燃，还是更吃“强势指令/调侃”那一套？' },
  { id: 'ds12', heat: 'spicy', type: 'dare', title: '5 分钟角色扮演', prompt: '立刻设定一个身份反差（如陌生人酒吧邂逅），在接下来 3 分钟内完全按人设对话调情。' },
  { id: 'ds13', heat: 'spicy', type: 'truth', title: '镜面与灯光', prompt: '全黑、微暗暖光、全开灯、还是对着镜子？选出最能点燃你的视觉模式并解释原因。' },
  { id: 'ds14', heat: 'spicy', type: 'dare', title: '手腕轻控指令', prompt: '十指相扣将对方双手轻按在头顶或椅背上（以舒适安全为前提），维持这个姿势完成一次深吻。' },
  { id: 'ds15', heat: 'spicy', type: 'truth', title: '最难忘的一次', prompt: '回想过往或我们之间最让你难以忘怀的一次亲密体验，到底是哪一个细节封了神？' },

  // ---- WILD (15) ----
  { id: 'dx01', heat: 'wild', type: 'truth', title: '终极愿望直问', prompt: '假设今晚我们约定好安全词且绝不评判，说出你内心最深处、最想和我尝试的一次大胆体验。' },
  { id: 'dx02', heat: 'wild', type: 'dare', title: '今晚专属口令', prompt: '现在为今晚定下一个“专属指令词”和一个“安全词”，并立刻测试一次服从指令的小互动。' },
  { id: 'dx03', heat: 'wild', type: 'truth', title: '情趣道具清单', prompt: '如果现在立刻下单两件提升亲密体验的道具（眼罩、丝带、精油、震动小物等），你会选哪两件？' },
  { id: 'dx04', heat: 'wild', type: 'dare', title: '两分钟绝对静止', prompt: '在对方同意下，由你轻柔固定 TA 的双手 2 分钟，期间只许 TA 闭眼感受你的吻与轻抚，不许反客为主。' },
  { id: 'dx05', heat: 'wild', type: 'truth', title: '嫉妒与占有阈值', prompt: '诚实回答：哪种程度的占有欲表现（留吻痕、管束穿搭、吃醋时的强势）会让你不仅不烦反而上头？' },
  { id: 'dx06', heat: 'wild', type: 'dare', title: '镜前拥吻挑战', prompt: '走到房间镜子前从背后环抱对方，要求 TA 必须睁着眼睛看着镜子里的你们，完成一次 20 秒深吻。' },
  { id: 'dx07', heat: 'wild', type: 'truth', title: '最想被怎样“治服”', prompt: '当你嘴硬、傲娇或假装推开我时，你心里其实最希望我用什么方式立刻拆穿并按住你？' },
  { id: 'dx08', heat: 'wild', type: 'dare', title: '声控指令游戏', prompt: '接下来 1 分钟不许用肢体引导，只许你用语言发出 3 个具体指令（如靠近、抬头、闭眼、吻这里），让对方逐一照做。' },
  { id: 'dx09', heat: 'wild', type: 'truth', title: '私密影像底线', prompt: '如果绝对保证只存在离线加密相册里，你愿意和我一起拍一组高质感剪影照或短片吗？最想拍什么构图？' },
  { id: 'dx10', heat: 'wild', type: 'dare', title: '攻守逆转时刻', prompt: '先让对方主导吻你 15 秒，然后由你用笃定果断的动作瞬间反客为主、接管整场节奏。' },
  { id: 'dx11', heat: 'wild', type: 'truth', title: '最快让你失控的台词', prompt: '说出或写下一句“只要我在耳边这样叫你/这样说，你几乎瞬间就会缴械”的必杀台词。' },
  { id: 'dx12', heat: 'wild', type: 'dare', title: '感官盲猜挑战', prompt: '对方闭眼，你用三种不同的触感（唇、指尖、发丝或微凉物件）轻触 TA 锁骨与手腕，猜错一次要接受你指定的一个吻。' },
  { id: 'dx13', heat: 'wild', type: 'truth', title: '半开放空间的刺激', prompt: '酒店落地窗、深夜车内、或只隔一道门的房间——哪一种“微带紧张感”的环境最戳中你的兴奋点？' },
  { id: 'dx14', heat: 'wild', type: 'dare', title: '求饶才能继续', prompt: '制造 20 秒若即若离的延迟挑逗，直到对方用你指定的称呼轻声说出“想要你”，才给予热烈的回应。' },
  { id: 'dx15', heat: 'wild', type: 'truth', title: '下一小时剧本', prompt: '关掉手机之前，用三句话导演我们接下来一小时的剧情——从第一个动作到事后安抚。' },
];
