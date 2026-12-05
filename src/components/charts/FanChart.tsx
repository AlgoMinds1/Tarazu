"use client";

import React, { useMemo, useState } from "react";
import { ForecastPoint } from "@/mock/mandis";
import { formatINR } from "@/lib/utils";

interface FanChartProps {
  data: ForecastPoint[];
  showBaseline?: boolean;
  height?: number;
  unit?: string;
}

export function FanChart({
  data,
  showBaseline = true,
  height = 280,
  unit = "₹/q",
}: FanChartProps) {
  const [activeIndex, setActiveIndex] = useState<number>(data.length - 1);

  const {
    minVal,
    maxVal,
    actualPath,
    medianPath,
    baselinePath,
    bandPath,
    coords,
  } = useMemo(() => {
    const vals: number[] = [];
    data.forEach((d) => {
      if (d.actual !== undefined) vals.push(d.actual);
      if (d.lower !== undefined) vals.push(d.lower);
      if (d.upper !== undefined) vals.push(d.upper);
      if (d.baseline !== undefined) vals.push(d.baseline);
    });
    const min = Math.floor((Math.min(...vals) - 100) / 100) * 100;
    const max = Math.ceil((Math.max(...vals) + 100) / 100) * 100;
    const w = 720;
    const h = 240;
    const padX = 16;
    const padY = 18;

    const xFor = (i: number) => padX + (i / Math.max(1, data.length - 1)) * (w - padX * 2);
    const yFor = (v: number) =>
      padY + (1 - (v - min) / Math.max(1, max - min)) * (h - padY * 2);

    const actualPts: string[] = [];
    const medianPts: string[] = [];
    const basePts: string[] = [];
    const upperPts: [number, number][] = [];
    const lowerPts: [number, number][] = [];

    const mapped = data.map((d, i) => {
      const x = xFor(i);
      if (d.actual !== undefined) actualPts.push(`${actualPts.length === 0 ? "M" : "L"}${x},${yFor(d.actual)}`);
      if (d.median !== undefined) medianPts.push(`${medianPts.length === 0 ? "M" : "L"}${x},${yFor(d.median)}`);
      if (d.baseline !== undefined) basePts.push(`${basePts.length === 0 ? "M" : "L"}${x},${yFor(d.baseline)}`);
      if (d.upper !== undefined && d.lower !== undefined) {
        upperPts.push([x, yFor(d.upper)]);
        lowerPts.push([x, yFor(d.lower)]);
      }
      return {
        x,
        yActual: d.actual !== undefined ? yFor(d.actual) : undefined,
        yMedian: d.median !== undefined ? yFor(d.median) : undefined,
        point: d,
      };
    });

    let band = "";
    if (upperPts.length > 1) {
      const top = upperPts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
      const bot = [...lowerPts]
        .reverse()
        .map((p) => `L${p[0]},${p[1]}`)
        .join(" ");
      band = `${top} ${bot} Z`;
    }

    return {
      minVal: min,
      maxVal: max,
      actualPath: actualPts.join(" "),
      medianPath: medianPts.join(" "),
      baselinePath: basePts.join(" "),
      bandPath: band,
      coords: mapped,
    };
  }, [data]);

  const active = coords[activeIndex] ?? coords[coords.length - 1];

  return (
    <div className="w-full">
      <div className="relative w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3">
        <svg
          viewBox="0 0 720 240"
          style={{ height }}
          className="w-full select-none"
          role="img"
          aria-label="Price forecast fan chart"
        >
          <defs>
            <filter id="limeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal grid lines */}
          {[0.2, 0.5, 0.8].map((frac, idx) => {
            const y = 18 + frac * (240 - 36);
            const labelVal = Math.round(maxVal - frac * (maxVal - minVal));
            return (
              <g key={idx}>
                <line
                  x1="16"
                  y1={y}
                  x2="704"
                  y2={y}
                  stroke="var(--line)"
                  strokeDasharray="3 4"
                />
                <text
                  x="20"
                  y={y - 5}
                  fill="var(--muted)"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {formatINR(labelVal)}
                </text>
              </g>
            );
          })}

          {/* Conformal interval band */}
          {bandPath && (
            <path d={bandPath} fill="var(--lime)" fillOpacity="0.12" />
          )}

          {/* Baseline dashed grey */}
          {showBaseline && baselinePath && (
            <path
              d={baselinePath}
              fill="none"
              stroke="var(--muted)"
              strokeWidth="1.75"
              strokeDasharray="5 5"
            />
          )}

          {/* Actual historical values (solid white/text) */}
          {actualPath && (
            <path
              d={actualPath}
              fill="none"
              stroke="var(--text)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          )}

          {/* Median forecast (lime with soft glow) */}
          {medianPath && (
            <path
              d={medianPath}
              fill="none"
              stroke="var(--lime)"
              strokeWidth="2.75"
              strokeLinecap="round"
              filter="url(#limeGlow)"
            />
          )}

          {/* Active crosshair */}
          {active && (
            <g>
              <line
                x1={active.x}
                y1="12"
                x2={active.x}
                y2="228"
                stroke="var(--line-strong)"
                strokeWidth="1"
              />
              {(active.yMedian ?? active.yActual) !== undefined && (
                <circle
                  cx={active.x}
                  cy={active.yMedian ?? active.yActual}
                  r="5.5"
                  fill="var(--lime)"
                  stroke="var(--bg)"
                  strokeWidth="2"
                />
              )}
            </g>
          )}

          {/* Invisible hit targets */}
          {coords.map((c, idx) => (
            <rect
              key={c.point.date}
              x={c.x - 14}
              y={0}
              width={28}
              height={240}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
            />
          ))}
        </svg>
      </div>

      {/* Touch & hover detail strip under chart (no modal over chart) */}
      {active && (
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface-raised)] px-3.5 py-2 text-xs">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-[var(--text)]">{active.point.date}</span>
            {active.point.actual !== undefined && (
              <span className="text-[var(--text)]">
                Actual: <strong className="font-mono-num">{formatINR(active.point.actual)}{unit}</strong>
              </span>
            )}
            {active.point.median !== undefined && (
              <span className="text-[var(--lime)]">
                Forecast: <strong className="font-mono-num">{formatINR(active.point.median)}{unit}</strong>
              </span>
            )}
            {active.point.lower !== undefined && active.point.upper !== undefined && (
              <span className="text-[var(--muted)]">
                Range: <span className="font-mono-num">{formatINR(active.point.lower)}–{formatINR(active.point.upper)}</span>
              </span>
            )}
          </div>
          {showBaseline && active.point.baseline !== undefined && (
            <span className="text-[var(--muted)]">
              Naive baseline: <span className="font-mono-num">{formatINR(active.point.baseline)}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
}
