import { useId, useState, type ReactNode } from "react";

export interface ChartDatum {
  label: string;
  value: number;
  meta?: string;
  color?: string;
}

const NICE_STEPS = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];

function niceTop(value: number): number {
  const target = Math.max(value * 1.12, 1);
  const base = 10 ** Math.floor(Math.log10(target));
  const norm = target / base;
  const step = NICE_STEPS.find((s) => s >= norm) ?? 10;
  return step * base;
}

/* ---------------------------- Bar chart ---------------------------- */

export function BarChart({
  data,
  formatValue,
  height = 220,
  onSelect,
}: {
  data: ChartDatum[];
  formatValue: (v: number) => string;
  height?: number;
  onSelect?: (index: number) => void;
}) {
  const W = 600;
  const H = height;
  const pad = { top: 22, right: 10, bottom: 32, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;
  const max = Math.max(...data.map((d) => d.value), 1);
  const tickMax = niceTop(max);
  const ticks = [0, 0.5, 1].map((t) => tickMax * t);
  const slot = plotW / Math.max(data.length, 1);
  const barW = Math.min(data.length === 1 ? 120 : 76, slot * 0.52);

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={data.map((d) => `${d.label}: ${formatValue(d.value)}`).join("; ")}
    >
      {ticks.map((t) => {
        const y = pad.top + plotH - (t / tickMax) * plotH;
        return (
          <g key={t}>
            <line
              x1={pad.left}
              x2={W - pad.right}
              y1={y}
              y2={y}
              className="chart-gridline"
            />
            <text x={pad.left - 10} y={y + 4} textAnchor="end" className="chart-tick">
              {formatValue(t)}
            </text>
          </g>
        );
      })}
      {data.map((d, i) => {
        const bh = Math.max(2, (d.value / tickMax) * plotH);
        const x = pad.left + slot * i + (slot - barW) / 2;
        const y = pad.top + plotH - bh;
        return (
          <g
            key={d.label}
            className={onSelect ? "bar-group bar-group--action" : "bar-group"}
            onClick={onSelect ? () => onSelect(i) : undefined}
            onKeyDown={
              onSelect
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect(i);
                    }
                  }
                : undefined
            }
            tabIndex={onSelect ? 0 : undefined}
            role={onSelect ? "button" : undefined}
            aria-label={onSelect ? `Buka unit ${d.label} di HRIS` : undefined}
          >
            <title>{d.meta ? `${d.label} · ${d.meta}` : d.label}</title>
            <rect
              x={x}
              y={y}
              width={barW}
              height={bh}
              rx={6}
              fill={d.color ?? "var(--chart-1)"}
              className="bar-rect"
            />
            <text x={x + barW / 2} y={y - 8} textAnchor="middle" className="chart-value">
              {formatValue(d.value)}
            </text>
            <text
              x={x + barW / 2}
              y={H - 12}
              textAnchor="middle"
              className="chart-label"
            >
              {d.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------------------- Line chart ---------------------------- */

export function LineChart({
  points,
  formatValue,
  color = "var(--chart-1)",
  height = 220,
}: {
  points: { label: string; value: number }[];
  formatValue: (v: number) => string;
  color?: string;
  height?: number;
}) {
  const gradientId = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = height;
  const pad = { top: 18, right: 16, bottom: 30, left: 46 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const values = points.map((p) => p.value);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const spanPad = Math.max((rawMax - rawMin) * 0.35, 0.6);
  const min = rawMin - spanPad;
  const max = rawMax + spanPad;

  const xFor = (i: number) => pad.left + (i / Math.max(points.length - 1, 1)) * plotW;
  const yFor = (v: number) => pad.top + plotH - ((v - min) / (max - min || 1)) * plotH;

  const line = points.map((p, i) => `${xFor(i)},${yFor(p.value)}`).join(" ");
  const area = `${pad.left},${pad.top + plotH} ${line} ${pad.left + plotW},${pad.top + plotH}`;
  const active = hover === null ? points.length - 1 : hover;

  return (
    <div
      className="line-chart"
      onPointerMove={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        const ratio = (e.clientX - box.left) / box.width;
        const idx = Math.round(
          Math.min(1, Math.max(0, (ratio - pad.left / W) / (plotW / W))) *
            (points.length - 1),
        );
        setHover(idx);
      }}
      onPointerLeave={() => setHover(null)}
    >
      <div className="chart-readout">
        <span>{points[active].label}</span>
        <strong>{formatValue(points[active].value)}</strong>
      </div>
      <svg
        className="chart-svg"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={points
          .map((p) => `${p.label}: ${formatValue(p.value)}`)
          .join("; ")}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.18" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 0.5, 1].map((t) => {
          const v = min + (max - min) * (1 - t);
          const y = pad.top + plotH * t;
          return (
            <g key={t}>
              <line x1={pad.left} x2={W - pad.right} y1={y} y2={y} className="chart-gridline" />
              {t < 1 && (
                <text x={pad.left - 10} y={y + 4} textAnchor="end" className="chart-tick">
                  {formatValue(v)}
                </text>
              )}
            </g>
          );
        })}
        <polygon points={area} fill={`url(#${gradientId})`} />
        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.map((p, i) => (
          <g key={p.label}>
            <circle
              cx={xFor(i)}
              cy={yFor(p.value)}
              r={i === active ? 4.6 : 3}
              fill="var(--card)"
              stroke={color}
              strokeWidth="2.2"
            />
            <text x={xFor(i)} y={H - 8} textAnchor="middle" className="chart-label">
              {p.label}
            </text>
          </g>
        ))}
        <line
          x1={xFor(active)}
          x2={xFor(active)}
          y1={pad.top}
          y2={pad.top + plotH}
          className="chart-cursor"
        />
      </svg>
    </div>
  );
}

/* ------------------------------ Donut ------------------------------ */

export function DonutChart({
  segments,
  centerLabel,
  centerValue,
}: {
  segments: { label: string; value: number; color: string }[];
  centerLabel: string;
  centerValue: ReactNode;
}) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  const R = 52;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={segments.map((s) => `${s.label}: ${s.value}`).join("; ")}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth="14" />
        {segments
          .filter((s) => s.value > 0)
          .map((s) => {
            const len = (s.value / total) * C;
            const el = (
              <circle
                key={s.label}
                cx="70"
                cy="70"
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth="14"
                strokeDasharray={`${Math.max(len - 2, 0)} ${C - Math.max(len - 2, 0)}`}
                strokeDashoffset={-offset}
                strokeLinecap="round"
                transform="rotate(-90 70 70)"
              />
            );
            offset += len;
            return el;
          })}
        <text x="70" y="66" textAnchor="middle" className="donut-value">
          {centerValue}
        </text>
        <text x="70" y="85" textAnchor="middle" className="donut-label">
          {centerLabel}
        </text>
      </svg>
      <ul className="donut-legend">
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <li key={s.label}>
              <span className="legend-dot" style={{ background: s.color }} />
              <span className="legend-label">{s.label}</span>
              <span className="legend-value">{s.value}</span>
              <span className="legend-pct">{Math.round((s.value / total) * 100)}%</span>
            </li>
          ))}
      </ul>
    </div>
  );
}
