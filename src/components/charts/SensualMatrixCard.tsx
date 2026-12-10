import { motion } from 'motion/react';
import type { SensualQuadrantProfile, SubTraitResult } from '../../types/assessment';

interface SensualMatrixCardProps {
  sensualQuadrant: SensualQuadrantProfile;
  subTraits: SubTraitResult[];
}

export function SensualMatrixCard({
  sensualQuadrant,
  subTraits,
}: SensualMatrixCardProps) {
  const plotLeft = 40;
  const plotRight = 260;
  const plotTop = 24;
  const plotBottom = 204;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const dotX = plotLeft + (sensualQuadrant.romanceScore / 100) * plotW;
  const dotY = plotBottom - (sensualQuadrant.sensualityScore / 100) * plotH;

  // Match highlighted corner to exact 55/55 threshold used in scoring.ts
  const isTopRight = sensualQuadrant.romanceScore >= 55 && sensualQuadrant.sensualityScore >= 55;
  const isBottomRight = sensualQuadrant.romanceScore >= 55 && sensualQuadrant.sensualityScore < 55;
  const isTopLeft = sensualQuadrant.romanceScore < 55 && sensualQuadrant.sensualityScore >= 55;
  const isBottomLeft = sensualQuadrant.romanceScore < 55 && sensualQuadrant.sensualityScore < 55;

  const midX = plotLeft + 0.55 * plotW;
  const midY = plotBottom - 0.55 * plotH;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      {/* Romance x Sensuality 2D Quadrant */}
      <div className="velvet-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#FDF6F8]">
            纯爱浪漫 × 感官张力象限
          </h3>
          <span className="rounded-full border border-[#D4456E]/35 bg-[#D4456E]/18 px-3 py-1 text-xs font-medium text-[#F7C5D3]">
            {sensualQuadrant.label}
          </span>
        </div>

        <div className="mt-4 flex justify-center">
          <svg
            viewBox="0 0 290 236"
            className="w-full max-w-[300px] select-none"
            role="img"
            aria-label="纯爱浪漫与感官张力二维象限图"
          >
            <rect
              x={plotLeft}
              y={plotTop}
              width={plotW}
              height={plotH}
              rx={12}
              fill="rgba(255, 224, 234, 0.03)"
              stroke="rgba(245, 214, 223, 0.16)"
              strokeWidth={1.2}
            />

            <line
              x1={midX}
              y1={plotTop}
              x2={midX}
              y2={plotBottom}
              stroke="rgba(245, 214, 223, 0.15)"
              strokeDasharray="4 4"
            />
            <line
              x1={plotLeft}
              y1={midY}
              x2={plotRight}
              y2={midY}
              stroke="rgba(245, 214, 223, 0.15)"
              strokeDasharray="4 4"
            />

            <text
              x={plotLeft + 8}
              y={plotTop + 16}
              fontSize="10"
              fontWeight={isTopLeft ? '700' : '400'}
              fill={isTopLeft ? '#F289A7' : '#9E828C'}
            >
              感官直觉
            </text>
            <text
              x={plotRight - 8}
              y={plotTop + 16}
              textAnchor="end"
              fontSize="10"
              fontWeight={isTopRight ? '700' : '400'}
              fill={isTopRight ? '#F289A7' : '#9E828C'}
            >
              灵肉共振
            </text>
            <text
              x={plotLeft + 8}
              y={plotBottom - 8}
              fontSize="10"
              fontWeight={isBottomLeft ? '700' : '400'}
              fill={isBottomLeft ? '#F289A7' : '#9E828C'}
            >
              克制留白
            </text>
            <text
              x={plotRight - 8}
              y={plotBottom - 8}
              textAnchor="end"
              fontSize="10"
              fontWeight={isBottomRight ? '700' : '400'}
              fill={isBottomRight ? '#F289A7' : '#9E828C'}
            >
              纯爱慢热
            </text>

            <text
              x={plotLeft + plotW / 2}
              y={plotBottom + 24}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#D6B8C2"
            >
              纯爱浪漫度 ({sensualQuadrant.romanceScore} 分) →
            </text>
            <text
              x={14}
              y={plotTop + plotH / 2}
              textAnchor="middle"
              fontSize="11"
              fontWeight="600"
              fill="#D6B8C2"
              transform={`rotate(-90 14 ${plotTop + plotH / 2})`}
            >
              感官敏锐度 ({sensualQuadrant.sensualityScore} 分) →
            </text>

            <line
              x1={dotX}
              y1={plotBottom}
              x2={dotX}
              y2={dotY}
              stroke="#E56389"
              strokeOpacity={0.38}
              strokeDasharray="3 3"
            />
            <line
              x1={plotLeft}
              y1={dotY}
              x2={dotX}
              y2={dotY}
              stroke="#E56389"
              strokeOpacity={0.38}
              strokeDasharray="3 3"
            />

            <motion.circle
              initial={{ r: 0, opacity: 0 }}
              animate={{ r: 14, opacity: 0.28 }}
              transition={{ duration: 0.55 }}
              cx={dotX}
              cy={dotY}
              fill="#E56389"
            />
            <motion.circle
              initial={{ r: 0 }}
              animate={{ r: 6 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              cx={dotX}
              cy={dotY}
              fill="#FDF6F8"
              stroke="#D4456E"
              strokeWidth={2.5}
            />
          </svg>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#C4A6B1] sm:text-sm">
          {sensualQuadrant.description}
        </p>
      </div>

      {/* 6 Sub-Trait Heat Bars */}
      <div className="velvet-card flex flex-col justify-between rounded-2xl p-5 sm:p-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-[#FDF6F8]">
              六大亲密细项热力指数
            </h3>
            <span className="rounded-full border border-[#F5D6DF]/14 bg-white/[0.04] px-3 py-1 text-xs font-medium text-[#D6B8C2]">
              情境开关拆解
            </span>
          </div>
          <p className="mt-1 text-xs text-[#BDA0AA]">
            由具体情境题交叉推演，呈现你在前戏氛围、角色代入与事后安抚上的隐秘敏感点
          </p>

          <div className="mt-5 space-y-4">
            {subTraits.map((trait) => (
              <div key={trait.key}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="text-xs font-semibold text-[#FDF6F8] sm:text-sm">
                    {trait.label}
                  </span>
                  <span className="tabular-nums text-xs font-bold text-[#F289A7]">
                    {trait.score}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${trait.score}%` }}
                    transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    className="h-full rounded-full bg-gradient-to-r from-[#7F1E40] via-[#D4456E] to-[#F59BB4]"
                  />
                </div>
                <p className="mt-1 text-[11px] text-[#9A7D88]">{trait.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
