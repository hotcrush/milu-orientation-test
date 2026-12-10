import {
  ArrowRight,
  Crown,
  Flame,
  Heart,
  Keyhole,
  LockKey,
  Sparkle,
  StarFour,
} from '@phosphor-icons/react';
import { motion } from 'motion/react';
import type { DraftSession } from '../types/assessment';
import type { ActiveModule } from './Navbar';

interface SuiteHubViewProps {
  draft: DraftSession | null;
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
  featured?: boolean;
}[] = [
  {
    id: 'factor23',
    number: '01',
    badge: '原版 69 题复刻',
    title: 'A–W 23 维性偏好测试（69 题完整版）',
    meta: '69 题完整版 / 23 题极速版 · 23 轴星芒雷达图 + A–W 完整得分表',
    description:
      '原汁原味还原全网经典的 A–W 23 项性心理因子矩阵（扮演、受辱、羞辱、同性、群体、暴露、臣服、征服、服从、控制、受虐、虐待、占有、纯爱、NTR、窥探、保护、叛逆、开放、被迫、强迫、跨性、恋物），自动高亮峰值因子并支持一键生成 23 维完整长图海报。',
    highlights: ['23 轴星芒大雷达图', '金色自动高亮峰值因子', 'A–W 完整得分表 + 长图海报'],
    featured: true,
  },
  {
    id: 'milu',
    number: '02',
    badge: '人气主推',
    title: '麋鹿八维性偏好原型测试',
    meta: '48 题深度 / 24 题速测 · 八维雷达 + 10 种暗夜麋鹿原型',
    description:
      '掌控还是臣服，纯爱还是张力？拆解 Dom/Sub 权力光谱、纯爱×感官象限与 6 项隐秘亲密开关，匹配你的专属暗夜麋鹿原型。',
    highlights: ['八维丝绒雷达图', 'Dom/Switch/Sub 光谱', '1080×2880 长图'],
  },
  {
    id: 'bdsm',
    number: '03',
    badge: '反差揭秘',
    title: 'BDSM 16 维亲密角色谱',
    meta: '36 题沉浸情境 · 16 种亲密角色百分比排行',
    description:
      '测出表面克制之下隐藏的 16 种反差角色浓度——主导、臣服、傲娇挑衅（Brat）、驯服者、野性狩猎、丝带束缚与纯爱温和全榜呈现。',
    highlights: ['Top 3 反差金字塔', '16 项角色全榜', '排行长图海报'],
  },
  {
    id: 'sri',
    number: '04',
    badge: '深度自察',
    title: '性压抑指数测评（SRI）',
    meta: '24 题心理量表 · 0–100 压抑仪表盘 + 松绑指南',
    description:
      '你的克制是真正的清冷自在，还是尚未松绑的羞耻内耗与理智刹车？量化四大成因维度，给出温和自我接纳建议。',
    highlights: ['半圆 SRI 仪表盘', '四大压抑成因', '松绑建议海报'],
  },
  {
    id: 'couple',
    number: '05',
    badge: '双人微醺',
    title: '双人暗夜愿望清单匹配',
    meta: '30 项 Yes / Maybe / No · 同机接力 & 异地加密密令',
    description:
      '双方各自匿名勾选 30 项暗夜亲密愿望，系统只揭晓彼此都心动的交集清单，任何单方拒绝的项目彻底保密不尴尬。',
    highlights: ['单方拒绝彻底隐藏', '同机接力 / 密令互换', '双人契合海报'],
  },
];

function ModuleIcon({ id }: { id: Exclude<ActiveModule, 'hub'> }) {
  switch (id) {
    case 'factor23':
      return <StarFour size={20} weight="fill" />;
    case 'milu':
      return <Flame size={20} weight="duotone" />;
    case 'bdsm':
      return <Crown size={20} weight="duotone" />;
    case 'sri':
      return <Keyhole size={20} weight="duotone" />;
    case 'couple':
      return <Heart size={20} weight="duotone" />;
  }
}

export function SuiteHubView({
  draft,
  onEnterModule,
  onResumeMiluDraft,
}: SuiteHubViewProps) {
  const draftCount = draft ? Object.keys(draft.answers).length : 0;

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 sm:px-6 lg:px-8">
      {/* Split Midnight Suite Hero */}
      <section className="grid grid-cols-1 items-center gap-8 pt-8 pb-12 lg:grid-cols-12 lg:gap-12 lg:pt-12 lg:pb-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-6"
        >
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.22em] text-[#E56389]">
            <Sparkle size={14} weight="fill" />
            <span>Milu Midnight Intimacy Suite</span>
          </p>

          <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#FDF6F8] sm:text-4xl lg:text-[46px] lg:leading-[1.16]">
            暗夜私密测评馆，
            <br />
            解码你的<span className="text-[#E56389]">情欲与隐秘偏好</span>
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#C9AEB8] sm:text-base">
            完整收录经典 A–W 23 维 69 题星芒测试、麋鹿八维性偏好、BDSM 16 维角色谱、性压抑指数（SRI）与双人暗夜愿望匹配。全程本地隐私计算，支持手机端与完整高清长图海报一键导出。
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onEnterModule('factor23')}
              className="velvet-glow-btn inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 py-3.5 text-sm font-semibold text-white transition active:scale-[0.98] sm:flex-none sm:px-8"
            >
              <span>开始 23 维 69 题完整版</span>
              <ArrowRight size={17} weight="bold" />
            </button>

            <button
              type="button"
              onClick={() => onEnterModule('couple')}
              className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#F5D6DF]/22 bg-white/[0.05] px-5 py-3.5 text-sm font-semibold text-[#FDF6F8] transition hover:border-[#D4456E]/55 hover:bg-[#D4456E]/15 active:scale-[0.98] sm:flex-none"
            >
              <Heart size={16} weight="duotone" className="text-[#E56389]" />
              <span>双人暗夜匹配</span>
            </button>
          </div>

          {draft && draftCount > 0 && (
            <button
              type="button"
              onClick={onResumeMiluDraft}
              className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-[#F289A7] hover:underline"
            >
              <span>检测到未完成的麋鹿八维测试进度（已答 {draftCount} 题），点此继续 →</span>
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
                <span>5 套暗夜完整测评 · 手机端 &amp; 高清海报全适配</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#F291AD]">
                  <LockKey size={14} weight="duotone" />
                  <span>纯前端零上传</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* 5-Module Bento Grid (1 Full-Width Flagship + 2x2 Balanced Grid = 0 Empty Cells) */}
      <section className="border-t border-[#F5D6DF]/10 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#FDF6F8] sm:text-3xl">
              选择今晚想探索的私密主题
            </h2>
            <p className="mt-2 text-sm text-[#BDA0AA]">
              单人深度剖析或双人微醺互测，所有结果均保存于本机「私密记录」中。
            </p>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-2">
          {SUITE_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => onEnterModule(mod.id)}
              className={`group flex flex-col justify-between rounded-3xl border p-6 text-left transition duration-200 active:scale-[0.99] sm:p-7 ${
                mod.featured
                  ? 'border-[#E56389]/45 bg-gradient-to-br from-[#3D1125]/85 via-[#1E0E17]/95 to-[#140A10] shadow-[0_20px_55px_rgba(143,34,70,0.3)] hover:border-[#E56389]/75 md:col-span-2'
                  : 'velvet-card hover:border-[#D4456E]/50'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D4456E]/22 text-[#F289A7]">
                      <ModuleIcon id={mod.id} />
                    </span>
                    <span className="tabular-nums text-xs font-semibold tracking-widest text-[#9E828C]">
                      NO.{mod.number}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                      mod.featured
                        ? 'bg-[#FDE6C4] text-[#1B110C]'
                        : 'border border-[#D4456E]/35 bg-[#D4456E]/15 text-[#F7C5D3]'
                    }`}
                  >
                    {mod.badge}
                  </span>
                </div>

                <h3 className="font-editorial mt-4 text-xl font-semibold text-[#FDF6F8] sm:text-2xl">
                  {mod.title}
                </h3>
                <p className="mt-1.5 text-xs font-medium text-[#F289A7]">{mod.meta}</p>
                <p className="mt-3 max-w-4xl text-sm leading-relaxed text-[#C9AEB8]">
                  {mod.description}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5D6DF]/10 pt-4">
                <div className="flex flex-wrap gap-1.5">
                  {mod.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-2.5 py-0.5 text-[11px] text-[#DFC6CE]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F7C5D3] transition group-hover:translate-x-1">
                  <span>立即进入</span>
                  <ArrowRight size={14} weight="bold" />
                </span>
              </div>
            </button>
          ))}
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
