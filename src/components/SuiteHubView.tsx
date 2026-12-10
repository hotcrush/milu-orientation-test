import {
  ArrowDown,
  ArrowRight,
  Crown,
  Fire,
  Flame,
  Heart,
  Keyhole,
  LockKey,
  Sparkle,
  StarFour,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import type { DraftSession } from '../types/assessment';
import { hasModuleAccess, type LicenseState } from '../utils/license';
import type { ActiveModule } from './Navbar';

interface SuiteHubViewProps {
  draft: DraftSession | null;
  license: LicenseState;
  onEnterModule: (mod: Exclude<ActiveModule, 'hub'>) => void;
  onResumeMiluDraft: () => void;
}

const SUITE_MODULES: {
  id: Exclude<ActiveModule, 'hub'>;
  number: string;
  badge: string;
  title: string;
  meta: string;
  description: string;
  highlights: string[];
}[] = [
  {
    id: 'factor23',
    number: '01',
    badge: '69 题 / 23 题',
    title: 'A–W 23 维性偏好测试',
    meta: '23 轴星芒雷达图 · A–W 完整因子得分表 · P2P 双人叠加对比',
    description:
      '覆盖扮演、臣服、征服、服从、控制、纯爱、窥探、占有、恋物等全部 23 项性心理因子，自动高亮峰值项并支持导出多平台分享海报。',
    highlights: ['23 轴星芒雷达', 'A–W 得分总表', 'P2P 双人叠加'],
  },
  {
    id: 'milu',
    number: '02',
    badge: '48 题 / 24 题',
    title: '麋鹿八维性偏好原型测试',
    meta: '八维雷达 · Dom / Switch / Sub 光谱 · 10 种麋鹿原型',
    description:
      '围绕主导、臣服、感官、纯爱、开放、张力、依恋与边界八大维度，生成灵肉二维象限、6 项细项热力与专属麋鹿人格原型。',
    highlights: ['八维雷达图', 'Dom/Sub 光谱', '10 种麋鹿原型'],
  },
  {
    id: 'bdsm',
    number: '03',
    badge: '36 题',
    title: 'BDSM 16 维亲密角色谱',
    meta: '16 种亲密角色百分比排行 · Top 3 反差金字塔',
    description:
      '同步测算主导掌控、柔情臣服、自由切换、傲娇挑衅（Brat）、驯服者、野性猎手、丝带束缚与纯爱温和等 16 种角色的匹配浓度。',
    highlights: ['Top 3 反差角色', '16 项角色全榜', '排行长图海报'],
  },
  {
    id: 'sri',
    number: '04',
    badge: '24 题',
    title: '性压抑指数测评（SRI）',
    meta: '0–100 压抑仪表盘 · 四维成因剖析 · 自我松绑建议',
    description:
      '从观念束缚、欲望表达顾虑、亲密紧绷感与自我愉悦许可门槛四个维度，量化评估内在克制与压抑程度，给出温和接纳指南。',
    highlights: ['SRI 综合仪表盘', '四大压抑成因', '温和松绑指南'],
  },
  {
    id: 'couple',
    number: '05',
    badge: '30 项双人',
    title: '双人愿望清单匹配',
    meta: 'Yes / Maybe / No 匿名勾选 · 同机接力 & 异地口令',
    description:
      '双方各自匿名勾选 30 项亲密愿望，系统仅揭晓彼此都心动的交集清单，任意一方选择不考虑的项目彻底隐藏保密。',
    highlights: ['单方拒绝隐藏', '同机 / 口令匹配', '双人契合海报'],
  },
  {
    id: 'proplus',
    number: '06',
    badge: '18+ · 5 项合集',
    title: 'PRO+ 成人进阶版（5 项 X 专属测评）',
    meta: '纯洁度 60 题 · 12 维情趣雷达 · 油门×刹车双控 · 暗黑依恋化学 · 45 张高能抽卡',
    description:
      '面向 X 与成熟受众的 5 项独立成人测评合集（144 道题 + 45 张双人抽卡），每项均配备可视化图表与 X 16:9 双语分享海报。',
    highlights: ['5 项独立成人测试', '12 维雷达 / 双控象限', 'X 16:9 双语海报'],
  },
];

function ModuleIcon({ id }: { id: Exclude<ActiveModule, 'hub'> }) {
  switch (id) {
    case 'factor23':
      return <StarFour size={20} weight="duotone" />;
    case 'milu':
      return <Flame size={20} weight="duotone" />;
    case 'bdsm':
      return <Crown size={20} weight="duotone" />;
    case 'sri':
      return <Keyhole size={20} weight="duotone" />;
    case 'couple':
      return <Heart size={20} weight="duotone" />;
    case 'proplus':
      return <Fire size={20} weight="duotone" />;
  }
}

export function SuiteHubView({
  draft,
  license,
  onEnterModule,
  onResumeMiluDraft,
}: SuiteHubViewProps) {
  const draftCount = draft ? Object.keys(draft.answers).length : 0;

  const scrollToModules = () => {
    const el = document.getElementById('suite-modules');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
      {/* Balanced Midnight Suite Hero (No single module spotlighted) */}
      <section className="grid grid-cols-1 items-center gap-8 pt-8 pb-12 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#E56389]">
            <Sparkle size={14} weight="fill" />
            <span>Milu Assessment Suite</span>
          </p>

          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#FDF6F8] sm:text-4xl lg:text-[46px] lg:leading-[1.16]">
            探索你的
            <span className="text-[#E56389]">亲密与偏好光谱</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            收录 6 套亲密关系与性心理探索工具，涵盖多维偏好雷达、角色浓度排行、压抑指数评估、双人匿名匹配与 18+ X 进阶版。全程本地运算，支持多平台分享海报。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={scrollToModules}
              className="velvet-glow-btn inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-7 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98]"
            >
              <span>浏览全部 6 项测评</span>
              <ArrowDown size={16} weight="bold" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F5D6DF]/14 bg-white/[0.03] px-4 py-3 text-xs text-[#C9AEB8]">
              <LockKey size={15} weight="duotone" className="text-[#E56389]" />
              <span>无需登录 · 数据仅留本机</span>
            </span>
          </div>

          {draft && draftCount > 0 && (
            <button
              type="button"
              onClick={onResumeMiluDraft}
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#F289A7] hover:underline"
            >
              <span>检测到未完成的测评草稿（已答 {draftCount} 题），点此继续 →</span>
            </button>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <div className="velvet-card relative overflow-hidden rounded-3xl p-2">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#160D12]">
              <img
                src="/hero-milu-noir.jpg"
                alt="午夜丝绒绯红月光下的麋鹿剪影"
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D090C]/80 via-transparent to-[#D4456E]/10" />
              <div className="absolute right-4 bottom-4 left-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#F5D6DF]/15 bg-[#0D090C]/70 px-4 py-2.5 text-xs text-[#EAD3DA] backdrop-blur-md">
                <span>6 套独立测评 · 支持手机端 &amp; 高清海报</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#F291AD]">
                  <LockKey size={14} weight="duotone" />
                  <span>纯前端零上传</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Equal-Weight 5-Module Catalog (All 5 identical width, style, and visual hierarchy) */}
      <section id="suite-modules" className="scroll-mt-20 border-t border-[#F5D6DF]/10 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#FDF6F8] sm:text-3xl">
              全部测评项目
            </h2>
            <p className="mt-2 text-sm text-[#BDA0AA]">
              六项独立测评自由选择，结果统一保存在本机「历史记录」中。
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4">
          {SUITE_MODULES.map((mod) => {
            const tierNote =
              mod.id === 'sri'
                ? '免费开放'
                : mod.id === 'proplus'
                  ? hasModuleAccess(license, 'proplus')
                    ? 'PRO+ 已解锁'
                    : 'PRO+ ¥39.9'
                  : mod.id === 'factor23' || mod.id === 'milu'
                    ? hasModuleAccess(license, mod.id)
                      ? '完整版已解锁'
                      : '快速版免费 · 完整版 Pro'
                    : hasModuleAccess(license, mod.id)
                      ? '已解锁'
                      : 'Pro / ¥9.9';

            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onEnterModule(mod.id)}
                className="velvet-card group grid w-full grid-cols-1 items-center gap-4 rounded-2xl p-5 text-left transition duration-200 hover:border-[#D4456E]/55 active:scale-[0.995] sm:p-6 lg:grid-cols-12 lg:gap-6"
              >
                {/* Left: Index + Icon + Title & Description */}
                <div className="flex items-start gap-4 lg:col-span-7">
                  <div className="flex shrink-0 flex-col items-center gap-1.5">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D4456E]/18 text-[#F289A7] transition group-hover:bg-[#D4456E]/28">
                      <ModuleIcon id={mod.id} />
                    </span>
                    <span className="tabular-nums text-[10px] font-semibold tracking-widest text-[#9E828C]">
                      {mod.number}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-editorial text-lg font-semibold text-[#FDF6F8] sm:text-xl">
                        {mod.title}
                      </h3>
                      <span className="rounded-full border border-[#D4456E]/35 bg-[#D4456E]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#F7C5D3]">
                        {mod.badge}
                      </span>
                      <span className="rounded-full border border-[#FDE6C4]/25 bg-[#FDE6C4]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#FDE6C4]">
                        {tierNote}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-[#F289A7]">{mod.meta}</p>
                    <p className="mt-2 text-xs leading-relaxed text-[#C9AEB8] sm:text-sm">
                      {mod.description}
                    </p>
                  </div>
                </div>

                {/* Right: Uniform Highlight Tags + Entry Arrow */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 pt-3.5 lg:col-span-5 lg:justify-end lg:border-t-0 lg:pt-0">
                  <div className="flex flex-wrap gap-1.5">
                    {mod.highlights.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-2.5 py-1 text-[11px] text-[#DFC6CE]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D4456E]/40 bg-[#D4456E]/16 px-4 py-2 text-xs font-semibold text-[#FDF6F8] transition group-hover:bg-[#D4456E] group-hover:text-white">
                    <span>进入测评</span>
                    <ArrowRight size={14} weight="bold" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <footer className="mt-12 rounded-2xl border border-[#F5D6DF]/12 bg-white/[0.03] px-6 py-5">
        <div className="flex items-start gap-3">
          <LockKey size={18} weight="duotone" className="mt-0.5 shrink-0 text-[#E56389]" />
          <p className="text-xs leading-relaxed text-[#B89BA5] sm:text-sm">
            所有亲密探索与角色体验均须以成年人“安全、理智、知情同意（SSC）”为前提。本合集纯属本地前端交互工具，所有答题与匹配数据仅保存于你的设备浏览器内，不经过任何服务器。
          </p>
        </div>
      </footer>
    </main>
  );
}
