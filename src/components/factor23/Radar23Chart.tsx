import { useState } from 'react';
import { motion } from 'motion/react';
import type { FactorCode, FactorScoreItem } from '../../data/factor23Module';

interface Radar23ChartProps {
  factors: FactorScoreItem[];
  maxScore: number;
  activeCode?: FactorCode | null;
  onSelectFactor?: (code: FactorCode) => void;
}

const VIEW_W = 540;
const VIEW_H = 510;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const RADIUS = 166;
const LABEL_RADIUS = 204;
const RINGS = [5, 10, 15, 20, 25];

/**
 * Matches the classic 23-factor chart geometry:
 * 'A 扮演' starts at 12 o'clock (-90°), proceeding counter-clockwise through 'W 恋物'.
 */
function factorPoint(idx: number, total: number, r: number): { x: number; y: number } {
  const angleDeg = -90 - (idx * 360) / total;
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: CX + r * Math.cos(rad),
    y: CY + r * Math.sin(rad),
  };
}

export function Radar23Chart({
  factors,
  maxScore,
  activeCode,
  onSelectFactor,
}: Radar23ChartProps) {
  const [hoveredCode, setHoveredCode] = useState<FactorCode | null>(null);
  const highlighted = hoveredCode ?? activeCode ?? null;
  const total = factors.length;

  const nodes = factors.map((f, idx) => {
    const scaledR = (Math.max(f.score, 1.2) / 25) * RADIUS;
    const isPeak = maxScore > 0 && f.score === maxScore;
    return {
      ...f,
      idx,
      isPeak,
      pt: factorPoint(idx, total, scaledR),
      edge: factorPoint(idx, total, RADIUS),
      labelPos: factorPoint(idx, total, LABEL_RADIUS),
    };
  });

  const polygonPoints = nodes.map((n) => `${n.pt.x},${n.pt.y}`).join(' ');

  return (
    <div className="flex w-full flex-col items-center">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full max-w-[520px] select-none"
        role="img"
        aria-label="A到W 23维性偏好星芒雷达图"
      >
        <defs>
          <radialGradient id="factor23Fill" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F585AD" stopOpacity="0.88" />
            <stop offset="65%" stopColor="#D4456E" stopOpacity="0.68" />
            <stop offset="100%" stopColor="#9B224A" stopOpacity="0.52" />
          </radialGradient>
        </defs>

        {/* Concentric spiderweb rings */}
        {RINGS.map((ring) => {
          const r = (ring / 25) * RADIUS;
          const pts = factors
            .map((_, idx) => {
              const p = factorPoint(idx, total, r);
              return `${p.x},${p.y}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 25 ? 'rgba(255, 224, 234, 0.025)' : 'none'}
              stroke="rgba(245, 214, 223, 0.16)"
              strokeWidth={ring === 25 ? 1.15 : 0.75}
            />
          );
        })}

        {/* 23 radial spokes */}
        {nodes.map((n) => (
          <line
            key={`spoke-${n.code}`}
            x1={CX}
            y1={CY}
            x2={n.edge.x}
            y2={n.edge.y}
            stroke="rgba(245, 214, 223, 0.13)"
            strokeWidth="0.8"
          />
        ))}

        {/* Starburst Data Polygon */}
        <motion.polygon
          initial={{ opacity: 0, scale: 0.68 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
          points={polygonPoints}
          fill="url(#factor23Fill)"
          stroke="#F79AB8"
          strokeWidth={1.8}
          strokeLinejoin="round"
        />

        {/* Vertex Dots */}
        {nodes.map((n) => {
          const isSelected = highlighted === n.code;
          return (
            <g
              key={`dot-${n.code}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredCode(n.code)}
              onMouseLeave={() => setHoveredCode(null)}
              onClick={() => onSelectFactor?.(n.code)}
            >
              <circle cx={n.pt.x} cy={n.pt.y} r={10} fill="transparent" />
              <circle
                cx={n.pt.x}
                cy={n.pt.y}
                r={n.isPeak || isSelected ? 4.5 : 2.6}
                fill={n.isPeak ? '#FDE6C4' : isSelected ? '#FFFFFF' : '#F7A8C2'}
                stroke="#160F14"
                strokeWidth={1.2}
              />
            </g>
          );
        })}

        {/* 23 Outer Labels with Automatic Peak Highlight Pill */}
        {nodes.map((n) => {
          const isSelected = highlighted === n.code;
          const isSpecial = n.isPeak || isSelected;
          const pillW = n.name.length >= 3 ? 44 : 38;
          const pillH = 22;

          return (
            <g
              key={`lbl-${n.code}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredCode(n.code)}
              onMouseLeave={() => setHoveredCode(null)}
              onClick={() => onSelectFactor?.(n.code)}
            >
              {isSpecial && (
                <rect
                  x={n.labelPos.x - pillW / 2}
                  y={n.labelPos.y - pillH / 2 - 1}
                  width={pillW}
                  height={pillH}
                  rx={6}
                  fill={n.isPeak ? '#FDE6C4' : '#D4456E'}
                  stroke={n.isPeak ? '#F5C689' : '#F7C5D3'}
                  strokeWidth={1}
                />
              )}
              <text
                x={n.labelPos.x}
                y={n.labelPos.y + 4}
                textAnchor="middle"
                fontSize="12"
                fontWeight={isSpecial ? 700 : 500}
                fill={n.isPeak ? '#1B110C' : isSelected ? '#FFFFFF' : '#EAD3DA'}
              >
                {n.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
