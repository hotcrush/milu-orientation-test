import { useState } from 'react';
import { motion } from 'motion/react';
import type { DimensionKey, DimensionResult } from '../../types/assessment';

interface RadarChartProps {
  dimensions: DimensionResult[];
  activeKey?: DimensionKey | null;
  onSelectDimension?: (key: DimensionKey) => void;
}

// Generous padded viewBox guarantees all 8 Chinese labels fit 100% inside even on 320px phones
const VIEW_W = 440;
const VIEW_H = 400;
const CX = VIEW_W / 2;
const CY = VIEW_H / 2;
const RADIUS = 108;
const RINGS = [25, 50, 75, 100];

function polarToCartesian(angleDeg: number, radius: number): { x: number; y: number } {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: CX + radius * Math.cos(rad),
    y: CY + radius * Math.sin(rad),
  };
}

export function RadarChart({
  dimensions,
  activeKey,
  onSelectDimension,
}: RadarChartProps) {
  const [hoveredKey, setHoveredKey] = useState<DimensionKey | null>(null);
  const highlighted = hoveredKey ?? activeKey ?? null;

  const count = dimensions.length;
  const step = 360 / count;

  const dataPoints = dimensions.map((dim, idx) => {
    const angle = idx * step;
    const r = (Math.max(dim.score, 8) / 100) * RADIUS;
    return {
      ...dim,
      angle,
      point: polarToCartesian(angle, r),
      labelPos: polarToCartesian(angle, RADIUS + 32),
      edgePos: polarToCartesian(angle, RADIUS),
    };
  });

  const polygonPoints = dataPoints.map((d) => `${d.point.x},${d.point.y}`).join(' ');

  return (
    <div className="flex w-full flex-col items-center">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="w-full max-w-[390px] select-none"
        role="img"
        aria-label="八大性偏好维度丝绒雷达图"
      >
        <defs>
          <radialGradient id="miluRadarFill" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#F289A7" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#B82B59" stopOpacity="0.18" />
          </radialGradient>
        </defs>

        {RINGS.map((ring) => {
          const r = (ring / 100) * RADIUS;
          const pts = dimensions
            .map((_, idx) => {
              const p = polarToCartesian(idx * step, r);
              return `${p.x},${p.y}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill={ring === 100 ? 'rgba(255, 224, 234, 0.025)' : 'none'}
              stroke="rgba(245, 214, 223, 0.16)"
              strokeWidth={ring === 100 ? 1.25 : 0.85}
              strokeDasharray={ring === 50 ? '3 3' : undefined}
            />
          );
        })}

        {dataPoints.map((d) => (
          <line
            key={`axis-${d.key}`}
            x1={CX}
            y1={CY}
            x2={d.edgePos.x}
            y2={d.edgePos.y}
            stroke="rgba(245, 214, 223, 0.14)"
            strokeWidth="1"
          />
        ))}

        {[50, 100].map((val) => {
          const p = polarToCartesian(0, (val / 100) * RADIUS);
          return (
            <text
              key={`tick-${val}`}
              x={p.x + 6}
              y={p.y + 4}
              fontSize="9"
              fill="#9E828C"
              className="tabular-nums"
            >
              {val}
            </text>
          );
        })}

        <motion.polygon
          initial={{ opacity: 0, scale: 0.72 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: `${CX}px ${CY}px` }}
          points={polygonPoints}
          fill="url(#miluRadarFill)"
          stroke="#E56389"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {dataPoints.map((d) => {
          const isHighlighted = highlighted === d.key;
          return (
            <g
              key={`node-${d.key}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredKey(d.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => onSelectDimension?.(d.key)}
            >
              <circle cx={d.point.x} cy={d.point.y} r={14} fill="transparent" />
              {isHighlighted && (
                <circle cx={d.point.x} cy={d.point.y} r={10} fill="#E56389" fillOpacity={0.3} />
              )}
              <circle
                cx={d.point.x}
                cy={d.point.y}
                r={isHighlighted ? 5.8 : 4.2}
                fill={isHighlighted ? '#FDF6F8' : '#E56389'}
                stroke="#160F14"
                strokeWidth={2}
              />
            </g>
          );
        })}

        {dataPoints.map((d) => {
          const isHighlighted = highlighted === d.key;
          let textAnchor: 'middle' | 'start' | 'end' = 'middle';
          let dx = 0;
          if (d.labelPos.x > CX + 20) {
            textAnchor = 'start';
            dx = 4;
          } else if (d.labelPos.x < CX - 20) {
            textAnchor = 'end';
            dx = -4;
          }

          let dy = 0;
          if (d.labelPos.y < CY - RADIUS) dy = -6;
          else if (d.labelPos.y > CY + RADIUS) dy = 6;

          return (
            <g
              key={`label-${d.key}`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredKey(d.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onClick={() => onSelectDimension?.(d.key)}
            >
              <text
                x={d.labelPos.x + dx}
                y={d.labelPos.y + dy - 3}
                textAnchor={textAnchor}
                fontSize="12.5"
                fontWeight={isHighlighted ? 700 : 600}
                fill={isHighlighted ? '#F7B4C7' : '#FDF6F8'}
              >
                {d.shortLabel}
              </text>
              <text
                x={d.labelPos.x + dx}
                y={d.labelPos.y + dy + 13}
                textAnchor={textAnchor}
                fontSize="11"
                fontWeight={600}
                fill="#C4A6B1"
                className="tabular-nums"
              >
                {d.score} 分
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
