import { motion } from 'motion/react';
import type { PowerDynamicProfile } from '../../types/assessment';

interface PowerDynamicBarProps {
  powerDynamic: PowerDynamicProfile;
}

const STOPS = [
  { pos: 0, title: '纯主导', sub: 'Dom' },
  { pos: 25, title: '偏主导', sub: 'Dom-Lean' },
  { pos: 50, title: '自由切换', sub: 'Switch' },
  { pos: 75, title: '偏臣服', sub: 'Sub-Lean' },
  { pos: 100, title: '纯臣服', sub: 'Sub' },
];

export function PowerDynamicBar({ powerDynamic }: PowerDynamicBarProps) {
  return (
    <div className="velvet-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[#FDF6F8]">
            亲密权力动态光谱（Dom / Switch / Sub）
          </h3>
          <p className="mt-0.5 text-xs text-[#BDA0AA]">{powerDynamic.label}</p>
        </div>
        <div className="tabular-nums flex items-center gap-2 text-xs">
          <span className="rounded-full border border-[#E56389]/35 bg-[#D4456E]/18 px-3 py-1 font-semibold text-[#F9C6D5]">
            主导 {powerDynamic.domScore}
          </span>
          <span className="rounded-full border border-[#F5D6DF]/18 bg-white/[0.05] px-3 py-1 font-semibold text-[#E8CDD6]">
            臣服 {powerDynamic.subScore}
          </span>
        </div>
      </div>

      {/* Continuous Dom -> Switch -> Sub Track */}
      <div className="mt-6">
        <div className="relative pt-2 pb-1">
          <div className="h-3 w-full rounded-full bg-gradient-to-r from-[#D4456E] via-[#6E1E3D] to-[#F29AB4]" />

          {!powerDynamic.isEgalitarian && (
            <motion.div
              initial={{ left: '50%', opacity: 0 }}
              animate={{ left: `${powerDynamic.balancePosition}%`, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 -translate-x-1/2"
            >
              <div className="h-7 w-7 rounded-full border-2 border-[#FDF6F8] bg-[#D4456E] shadow-[0_0_18px_rgba(229,99,137,0.85)]" />
            </motion.div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-5 gap-0.5 text-center sm:gap-1">
          {STOPS.map((stop) => (
            <div key={stop.sub} className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-[#E8CDD6] sm:text-xs">
                {stop.title}
              </span>
              <span className="mt-0.5 hidden text-[10px] text-[#9A7D88] sm:block">
                {stop.sub}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-4 rounded-xl border border-[#F5D6DF]/10 bg-white/[0.03] px-4 py-3 text-xs leading-relaxed text-[#C9AEB8] sm:text-sm">
        {powerDynamic.description}
      </p>
    </div>
  );
}
