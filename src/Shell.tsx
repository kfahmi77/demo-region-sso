import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  EMPLOYEES,
  REGIONS,
  ROLES,
  formatNum,
  scopeName,
  scopeSites,
  type ServiceId,
  type Session,
} from "./data";
import { Avatar, CapabilityList, Icon, Logo, ScopeChip, ScopeDots } from "./ui";

const SERVICES: { id: ServiceId; label: string; icon: "users" | "chart" }[] = [
  { id: "hris", label: "HRIS", icon: "users" },
  { id: "analytic", label: "Analytic", icon: "chart" },
];

export function Shell({
  session,
  service,
  onNavigate,
  onLogout,
  onShowSession,
  children,
}: {
  session: Session;
  service: ServiceId | null;
  onNavigate: (s: ServiceId | null) => void;
  onLogout: () => void;
  onShowSession: () => void;
  children: ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const user = session.user;
  const regions = user.regions;
  const sites = scopeSites(regions);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const openSession = () => {
    setMenuOpen(false);
    onShowSession();
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => onNavigate(null)}
            aria-label="Beranda workspace"
          >
            <Logo />
          </button>

          <span className="topbar-divider" aria-hidden="true" />

          <nav className="service-switch" aria-label="Layanan">
            {SERVICES.map((s) => (
              <button
                key={s.id}
                type="button"
                className="service-tab"
                aria-current={service === s.id ? "page" : undefined}
                onClick={() => onNavigate(s.id)}
              >
                <Icon name={s.icon} size={15} />
                {s.label}
              </button>
            ))}
          </nav>

          <div className="topbar-right">
            <button
              type="button"
              className="scope-pill"
              onClick={openSession}
              title="Cakupan sesi & klaim token"
            >
              <ScopeDots regions={regions} />
              <span className="scope-pill-text">
                <span>{scopeName(regions)}</span>
                <span className="scope-pill-rest">
                  <span className="scope-pill-sep"> · </span>
                  {sites.length} unit
                </span>
              </span>
              <Icon name="shield" size={14} />
            </button>

            <div className="user-menu" ref={menuRef}>
              <button
                type="button"
                className="user-btn"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
              >
                <Avatar initials={user.initials} region={user.homeRegion} />
                <span className="user-meta">
                  <span className="user-name">{user.name}</span>
                  <span className="user-role">{ROLES[user.role].label}</span>
                </span>
                <Icon name="chevron" size={14} className="user-chevron" />
              </button>
              {menuOpen && (
                <div className="menu" role="menu">
                  <div className="menu-head">
                    <span className="menu-name">{user.name}</span>
                    <span className="menu-email">{user.email}</span>
                    <span className="menu-scope">
                      <ScopeChip regions={regions} />
                      <span className="menu-scope-sites">{sites.join(" · ")}</span>
                    </span>
                  </div>
                  <button type="button" role="menuitem" className="menu-item" onClick={openSession}>
                    <Icon name="shield" size={16} />
                    Klaim & cakupan sesi
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="menu-item menu-item--danger"
                    onClick={onLogout}
                  >
                    <Icon name="logout" size={16} />
                    Keluar dari SSO
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {children}
    </div>
  );
}

export function SessionModal({
  session,
  onClose,
  onLogout,
}: {
  session: Session;
  onClose: () => void;
  onLogout: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const user = session.user;
  const regions = user.regions;
  const sites = scopeSites(regions);
  const minutesLeft = Math.max(0, Math.round((session.expiresAt - Date.now()) / 60000));
  const visible = EMPLOYEES.filter((e) => regions.includes(e.region)).length;

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal session-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="claims-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal-head">
          <div>
            <p className="eyebrow">SSO · id.tmi.co.id</p>
            <h2 id="claims-title">Klaim sesi & cakupan</h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup" ref={closeRef}>
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="session-grid">
          <div className="session-scope">
            <div className="session-user">
              <Avatar initials={user.initials} region={user.homeRegion} size="lg" />
              <div>
                <strong>{user.name}</strong>
                <span>
                  {ROLES[user.role].label} · {scopeName(regions)}
                </span>
              </div>
            </div>
            <dl className="session-facts">
              <div className="fact-wide">
                <dt>Region ({regions.length})</dt>
                <dd className="session-regions">
                  <ScopeDots regions={regions} />
                  {regions.map((r) => REGIONS[r].name).join(" · ")}
                </dd>
              </div>
              <div>
                <dt>Home base</dt>
                <dd>
                  <span
                    className="region-dot"
                    style={{ background: REGIONS[user.homeRegion].color }}
                  />
                  {REGIONS[user.homeRegion].name}
                </dd>
              </div>
              <div>
                <dt>Unit</dt>
                <dd>{sites.length}</dd>
              </div>
              <div>
                <dt>Karyawan terlihat</dt>
                <dd>{formatNum(visible)}</dd>
              </div>
              {user.employeeId && (
                <div>
                  <dt>Employee ID</dt>
                  <dd className="mono">{user.employeeId}</dd>
                </div>
              )}
              <div>
                <dt>Masa berlaku</dt>
                <dd>± {minutesLeft} menit tersisa</dd>
              </div>
            </dl>
            <div className="session-caps">
              <span className="micro-label">Kapabilitas peran</span>
              <CapabilityList role={user.role} compact />
            </div>
          </div>

          <div className="session-claims">
            <div className="claims-head">
              <span className="micro-label">Access token · claims</span>
              <span className="badge">RS256 · 30 mnt</span>
            </div>
            <pre className="claims-code">{JSON.stringify(session.claims, null, 2)}</pre>
            <p className="claims-note">
              UI memakai claims ini untuk menyembunyikan affordance. Penegakan akhir
              tetap di API per layanan — region adalah wajib filter, bukan preferensi.
            </p>
          </div>
        </div>

        <footer className="modal-foot">
          <span className="mono">sid: {session.sid}</span>
          <div className="modal-actions">
            <button type="button" className="btn btn-quiet" onClick={onClose}>
              Tutup
            </button>
            <button type="button" className="btn btn-danger-ghost" onClick={onLogout}>
              <Icon name="logout" size={16} />
              Keluar
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

