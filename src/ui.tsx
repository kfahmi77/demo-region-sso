import type { ReactNode } from "react";
import {
  CAPS,
  CAPABILITY_LABEL,
  REGIONS,
  scopeName,
  scopeSites,
  type Capability,
  type RegionId,
} from "./data";

type IconName =
  | "grid"
  | "users"
  | "chart"
  | "search"
  | "close"
  | "check"
  | "chevron"
  | "arrow"
  | "download"
  | "clock"
  | "shield"
  | "logout"
  | "building"
  | "alert"
  | "calendar"
  | "info"
  | "filter";

const ICON_PATHS: Record<IconName, ReactNode> = {
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20" />
      <circle cx="9" cy="7" r="3.5" />
      <path d="M22 20v-1.5a4 4 0 0 0-3-3.87" />
      <path d="M16 3.63a3.5 3.5 0 0 1 0 6.74" />
    </>
  ),
  chart: (
    <>
      <path d="M3 20h18" />
      <rect x="5" y="11" width="3.2" height="6" rx="1" />
      <rect x="10.4" y="6" width="3.2" height="11" rx="1" />
      <rect x="15.8" y="9" width="3.2" height="8" rx="1" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m20 20-4.6-4.6" />
    </>
  ),
  close: <path d="M5 5l14 14M19 5L5 19" />,
  check: <path d="m4 12.5 5 5L20 6.5" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  download: (
    <>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.4l3.4 2" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8-7.5 9.5-4.3-1.5-7.5-4.9-7.5-9.5V6L12 3Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </>
  ),
  logout: (
    <>
      <path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15" />
      <path d="M10 8l-4 4 4 4" />
      <path d="M6 12h10" />
    </>
  ),
  building: (
    <>
      <path d="M4 21V6.5L12 3l8 3.5V21" />
      <path d="M2.5 21h19" />
      <path d="M9 21v-5h6v5" />
      <path d="M8.5 9h1.5M14 9h1.5M8.5 12.5H10M14 12.5h1.5" />
    </>
  ),
  alert: (
    <>
      <path d="M12 3.5 22 20H2L12 3.5Z" />
      <path d="M12 9v4.5" />
      <path d="M12 16.8v.2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="16" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5" />
      <path d="M12 7.6v.2" />
    </>
  ),
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8L3 5Z" />,
};

export function Icon({
  name,
  size = 18,
  strokeWidth = 1.7,
  className,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}

export function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className={`brand${onDark ? " brand--dark" : ""}`}>
      <span className="brand-mark" aria-hidden="true">
        <img className="brand-logo" src="/tmi-logo.svg" alt="" />
      </span>
      <span className="brand-word">TMI</span>
    </span>
  );
}

export function ScopeDots({ regions }: { regions: RegionId[] }) {
  return (
    <span className="region-dots" aria-hidden="true">
      {regions.map((r) => (
        <span key={r} className="region-dot" style={{ background: REGIONS[r].color }} />
      ))}
    </span>
  );
}

export function ScopeChip({
  regions,
  sites = false,
  compact = false,
}: {
  regions: RegionId[];
  sites?: boolean;
  compact?: boolean;
}) {
  return (
    <span className={`region-chip${compact ? " region-chip--compact" : ""}`}>
      <ScopeDots regions={regions} />
      {scopeName(regions)}
      {sites && (
        <span className="region-sites" aria-label={`Unit: ${scopeSites(regions).join(", ")}`}>
          {scopeSites(regions).join(" · ")}
        </span>
      )}
    </span>
  );
}

const BADGE_TONES = {
  neutral: "",
  positive: "badge--positive",
  warning: "badge--warning",
  danger: "badge--danger",
  info: "badge--info",
} as const;

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: keyof typeof BADGE_TONES;
}) {
  return <span className={`badge ${BADGE_TONES[tone]}`}>{children}</span>;
}

export function Stat({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon: IconName;
  accent?: string;
}) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon" style={accent ? { color: accent } : undefined}>
          <Icon name={icon} size={17} />
        </span>
      </div>
      <div className="stat-value">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}

export function Segmented({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string; meta?: string; dot?: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className="segment"
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
        >
          {opt.dot && (
            <span className="segment-dot" style={{ background: opt.dot }} aria-hidden="true" />
          )}
          {opt.label}
          {opt.meta && <span className="segment-meta">{opt.meta}</span>}
        </button>
      ))}
    </div>
  );
}

export function Avatar({
  initials,
  region,
  size = "md",
}: {
  initials: string;
  region: RegionId;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <span
      className={`avatar avatar--${size}`}
      style={{ background: REGIONS[region].soft, color: REGIONS[region].color }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

export function CapabilityList({
  role,
  compact = false,
}: {
  role: keyof typeof CAPS;
  compact?: boolean;
}) {
  const caps = Object.keys(CAPABILITY_LABEL) as Capability[];
  return (
    <ul className={`cap-list${compact ? " cap-list--compact" : ""}`}>
      {caps.map((cap) => {
        const allowed = CAPS[role][cap];
        return (
          <li key={cap} className={allowed ? "cap cap--on" : "cap cap--off"}>
            <span className="cap-icon" aria-hidden="true">
              <Icon name={allowed ? "check" : "close"} size={12} strokeWidth={2.4} />
            </span>
            <span>{CAPABILITY_LABEL[cap]}</span>
            <span className="sr-only">{allowed ? "diizinkan" : "tidak diizinkan"}</span>
          </li>
        );
      })}
    </ul>
  );
}

export function Sparkline({ values, color }: { values: number[]; color: string }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 96 + 2;
      const y = 28 - ((v - min) / span) * 24;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  return (
    <svg className="sparkline" viewBox="0 0 100 32" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
