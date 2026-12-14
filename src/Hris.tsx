import { Fragment, useEffect, useRef, useState } from "react";
import {
  ALL_SITES,
  CAPS,
  EMPLOYEES,
  REGIONS,
  ROLES,
  SITES,
  contractDays,
  formatNum,
  formatPct,
  formatRp,
  scopeName,
  scopeSites,
  totalsFor,
  type ApprovalRequest,
  type Employee,
  type EmployeeStatus,
  type RegionId,
  type Session,
  type SiteId,
} from "./data";
import { ScopeFilterBar } from "./ScopeFilter";
import { Avatar, Badge, Icon, ScopeDots, Stat } from "./ui";

type Tab = "karyawan" | "persetujuan";
type Tone = "success" | "danger" | "info";

const STATUS_TONE: Record<EmployeeStatus, "positive" | "neutral" | "info"> = {
  Tetap: "positive",
  Kontrak: "neutral",
  Percobaan: "info",
};

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");
}

function csvCell(v: string | number | null): string {
  const s = v === null ? "" : String(v);
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function Hris({
  session,
  requests,
  regionFilter,
  siteFilter,
  onRegionFilter,
  onSiteFilter,
  onDecide,
  notify,
}: {
  session: Session;
  requests: ApprovalRequest[];
  regionFilter: RegionId | "all";
  siteFilter: SiteId | "all";
  onRegionFilter: (r: RegionId | "all") => void;
  onSiteFilter: (s: SiteId | "all") => void;
  onDecide: (id: string, status: "approved" | "rejected") => void;
  notify: (message: string, tone?: Tone) => void;
}) {
  const user = session.user;
  const regions = user.regions;
  const sites = scopeSites(regions);
  const multi = regions.length > 1;
  const homeColor = REGIONS[user.homeRegion].color;
  const caps = CAPS[user.role];
  const [tab, setTab] = useState<Tab>("karyawan");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EmployeeStatus | "all">("all");
  const [selected, setSelected] = useState<Employee | null>(null);

  const scopedAll = EMPLOYEES.filter((e) => regions.includes(e.region));
  const regionScoped =
    regionFilter === "all"
      ? scopedAll
      : scopedAll.filter((e) => e.region === regionFilter);
  const scoped =
    siteFilter === "all"
      ? regionScoped
      : regionScoped.filter((e) => e.site === siteFilter);
  const totals = totalsFor(scoped);

  const filtered = scoped
    .filter((e) => statusFilter === "all" || e.status === statusFilter)
    .filter((e) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return [e.name, e.email, e.position, e.id, e.dept]
        .join(" ")
        .toLowerCase()
        .includes(q);
    })
    .sort((a, b) => {
      const siteDelta = ALL_SITES.indexOf(a.site) - ALL_SITES.indexOf(b.site);
      return siteDelta !== 0 ? siteDelta : a.name.localeCompare(b.name, "id");
    });

  const withinFilter = (r: ApprovalRequest) =>
    regions.includes(r.region) &&
    (regionFilter === "all" || r.region === regionFilter) &&
    (siteFilter === "all" || r.site === siteFilter);

  const pending = requests.filter(
    (r) => withinFilter(r) && r.status === "pending",
  );
  const decided = requests.filter(
    (r) => withinFilter(r) && r.status !== "pending",
  );
  const groupCounts = new Map<RegionId, number>();
  for (const e of filtered) {
    groupCounts.set(e.region, (groupCounts.get(e.region) ?? 0) + 1);
  }
  const scopeText =
    siteFilter !== "all"
      ? `unit ${siteFilter} · ${REGIONS[SITES[siteFilter].region].name}`
      : regionFilter !== "all"
        ? `${REGIONS[regionFilter].name} · ${REGIONS[regionFilter].sites.length} unit`
        : multi
          ? `${sites.length} unit · ${regions.length} region`
          : `${sites.length} unit`;

  const canDecide = (r: ApprovalRequest) =>
    r.kind === "cuti" ? caps.approveLeave : caps.approveOvertime;

  const shiftSite = (next: SiteId | "all") => {
    setSelected(null);
    onSiteFilter(next);
  };

  const exportCsv = () => {
    const includeSalary = caps.salary;
    const header = [
      "ID",
      "Nama",
      "Email",
      "Unit",
      "Kota",
      ...(multi ? ["Region"] : []),
      "Posisi",
      "Departemen",
      "Status",
      "Kehadiran (%)",
      ...(includeSalary ? ["Gaji (IDR)"] : []),
      "Kontrak berakhir",
    ];
    const lines = filtered.map((e) =>
      [
        e.id,
        e.name,
        e.email,
        e.site,
        SITES[e.site].city,
        ...(multi ? [REGIONS[e.region].name] : []),
        e.position,
        e.dept,
        e.status,
        (e.attendance * 100).toFixed(1),
        ...(includeSalary ? [e.salary] : []),
        e.contractEnd ?? "Tetap",
      ]
        .map(csvCell)
        .join(","),
    );
    const blob = new Blob(["\ufeff", [header.join(","), ...lines].join("\r\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const scopeSlug =
      siteFilter !== "all"
        ? siteFilter.toLowerCase()
        : regionFilter !== "all"
          ? regionFilter
          : multi
            ? "group"
            : user.regions[0];
    a.download = `hris-${scopeSlug}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify(`${filtered.length} baris diekspor ke CSV.`, "success");
  };

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">
            <ScopeDots regions={regions} />
            Kepegawaian · {scopeName(regions)}
          </p>
          <h1>HRIS</h1>
          <p className="page-sub">
            {formatNum(totals.headcount)} karyawan di {scopeText}
            {!multi && " · cakupan dari token SSO"}
          </p>
        </div>
        <div className="page-aside">
          <Badge tone="info">{ROLES[user.role].label}</Badge>
          <span className="data-stamp">
            <Icon name="clock" size={14} /> Data demo · Des 2026
          </span>
        </div>
      </header>

      <div className="stat-grid">
        <Stat
          label="Karyawan aktif"
          value={formatNum(totals.headcount)}
          hint={`${scoped.length === 0 ? 0 : new Set(scoped.map((e) => e.site)).size} unit dalam cakupan`}
          icon="users"
        />
        <Stat
          label="Kehadiran bulan ini"
          value={formatPct(totals.attendance * 100)}
          hint="rata-rata absensi 30 hari"
          icon="check"
          accent={homeColor}
        />
        <Stat
          label="Kontrak ≤ 90 hari"
          value={formatNum(totals.expiring)}
          hint="perlu perpanjangan / keputusan"
          icon="alert"
        />
        <Stat
          label="Persetujuan menunggu"
          value={formatNum(pending.length)}
          hint="cuti & lembur"
          icon="calendar"
        />
      </div>

      <ScopeFilterBar
        regions={regions}
        regionFilter={regionFilter}
        siteFilter={siteFilter}
        visibleCount={filtered.length}
        onRegion={(next) => {
          setSelected(null);
          onRegionFilter(next);
        }}
        onSite={shiftSite}
      />

      <div className="tabs" role="tablist" aria-label="Bagian HRIS">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "karyawan"}
          className="tab"
          onClick={() => setTab("karyawan")}
        >
          Karyawan
          <span className="tab-count">{filtered.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "persetujuan"}
          className="tab"
          onClick={() => setTab("persetujuan")}
        >
          Persetujuan
          <span className={`tab-count${pending.length ? " tab-count--alert" : ""}`}>
            {pending.length}
          </span>
        </button>
      </div>

      {tab === "karyawan" ? (
        <section className="card table-card" role="tabpanel" aria-label="Direktori karyawan">
          <div className="toolbar">
            <div className="toolbar-main">
              <label className="search">
                <span className="sr-only">Cari karyawan</span>
                <Icon name="search" size={17} />
                <input
                  type="search"
                  placeholder="Cari nama, posisi, atau ID…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                {query && (
                  <button
                    type="button"
                    className="search-clear"
                    aria-label="Hapus pencarian"
                    onClick={() => setQuery("")}
                  >
                    <Icon name="close" size={14} />
                  </button>
                )}
              </label>
              <label className="select-wrap">
                <span className="sr-only">Filter status</span>
                <Icon name="filter" size={15} />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as EmployeeStatus | "all")}
                >
                  <option value="all">Semua status</option>
                  <option value="Tetap">Tetap</option>
                  <option value="Kontrak">Kontrak</option>
                  <option value="Percobaan">Percobaan</option>
                </select>
              </label>
            </div>
            <div className="toolbar-side">
              {!caps.salary && (
                <span className="toolbar-note">
                  <Icon name="shield" size={14} /> Gaji disembunyikan
                </span>
              )}
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={exportCsv}
                disabled={!caps.exportData || filtered.length === 0}
                title={caps.exportData ? "Ekspor hasil filter" : "Peran Anda tidak memiliki izin ekspor"}
              >
                <Icon name="download" size={15} />
                Ekspor CSV
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">
                <Icon name="search" size={22} />
              </span>
              <h3>Tidak ada karyawan cocok</h3>
              <p>Ubah kata kunci, status, atau unit untuk melihat hasil lain.</p>
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("all");
                  onRegionFilter("all");
                  shiftSite("all");
                }}
              >
                Reset filter
              </button>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Karyawan</th>
                    <th scope="col">Unit</th>
                    <th scope="col">Posisi</th>
                    <th scope="col">Status</th>
                    <th scope="col">Kehadiran</th>
                    {caps.salary && <th scope="col">Gaji / bln</th>}
                    <th scope="col">Kontrak</th>
                    <th scope="col">
                      <span className="sr-only">Detail</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e, i) => {
                    const days = contractDays(e);
                    const showGroup =
                      multi &&
                      regionFilter === "all" &&
                      (i === 0 || filtered[i - 1].region !== e.region);
                    return (
                      <Fragment key={e.id}>
                      {showGroup && (
                        <tr className="group-row">
                          <td colSpan={caps.salary ? 8 : 7}>
                            <span className="group-cell">
                              <ScopeDots regions={[e.region]} />
                              {REGIONS[e.region].name}
                              <span className="group-count">
                                · {groupCounts.get(e.region) ?? 0} karyawan
                              </span>
                            </span>
                          </td>
                        </tr>
                      )}
                      <tr
                        onClick={() => setSelected(e)}
                        onKeyDown={(ev) => {
                          if (ev.key === "Enter" || ev.key === " ") {
                            ev.preventDefault();
                            setSelected(e);
                          }
                        }}
                        tabIndex={0}
                        aria-label={`Lihat detail ${e.name}`}
                      >
                        <td>
                          <div className="person">
                            <Avatar initials={initialsOf(e.name)} region={e.region} size="sm" />
                            <div className="person-text">
                              <span className="person-name">
                                {e.name}
                                {e.id === user.employeeId && (
                                  <span className="self-tag">Anda</span>
                                )}
                              </span>
                              <span className="person-id mono">
                                {e.id} · {e.dept}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="site-cell">
                            <strong>{e.site}</strong>
                            <span>
                              {SITES[e.site].city}
                              {multi ? ` · ${REGIONS[e.region].name}` : ""}
                            </span>
                          </span>
                        </td>
                        <td className="cell-position">{e.position}</td>
                        <td>
                          <Badge tone={STATUS_TONE[e.status]}>{e.status}</Badge>
                        </td>
                        <td>
                          <span className="meter-cell">
                            <span className="meter" aria-hidden="true">
                              <span style={{ width: `${(e.attendance - 0.85) / 0.15 * 100}%` }} />
                            </span>
                            <span className="mono">{formatPct(e.attendance * 100)}</span>
                          </span>
                        </td>
                        {caps.salary && <td className="mono cell-salary">{formatRp(e.salary)}</td>}
                        <td>
                          {days === null ? (
                            <span className="cell-muted">Tetap</span>
                          ) : (
                            <span className={`days${days <= 90 ? " days--warn" : ""}`}>
                              {days} hari
                            </span>
                          )}
                        </td>
                        <td>
                          <button
                            type="button"
                            className="row-open"
                            aria-label={`Buka detail ${e.name}`}
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setSelected(e);
                            }}
                          >
                            <Icon name="arrow" size={15} />
                          </button>
                        </td>
                      </tr>
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="card approvals-card" role="tabpanel" aria-label="Persetujuan">
          <div className="approvals-head">
            <div>
              <h2>Antrian persetujuan</h2>
              <p className="card-sub">
                {ROLES[user.role].label} ·{" "}
                {siteFilter !== "all"
                  ? `${siteFilter} · ${REGIONS[SITES[siteFilter].region].name}`
                  : regionFilter !== "all"
                    ? REGIONS[regionFilter].name
                    : scopeName(regions)}{" "}
                · {pending.length} menunggu
              </p>
            </div>
            <span className="policy">
              <Icon name="shield" size={14} />
              {caps.approveLeave || caps.approveOvertime
                ? `Anda dapat menyetujui ${[
                    caps.approveLeave ? "cuti" : null,
                    caps.approveOvertime ? "lembur" : null,
                  ]
                    .filter(Boolean)
                    .join(" & ")}`
                : "Mode tinjau — tanpa hak persetujuan"}
            </span>
          </div>

          {pending.length === 0 ? (
            <div className="empty">
              <span className="empty-icon">
                <Icon name="check" size={22} />
              </span>
              <h3>Antrian bersih</h3>
              <p>Semua pengajuan di cakupan unit Anda sudah diputuskan.</p>
            </div>
          ) : (
            <ul className="request-list">
              {pending.map((r) => {
                const allowed = canDecide(r);
                return (
                  <li key={r.id} className="request">
                    <span className={`request-kind request-kind--${r.kind}`}>
                      <Icon name={r.kind === "cuti" ? "calendar" : "clock"} size={17} />
                    </span>
                    <div className="request-main">
                      <div className="request-title">
                        <strong>{r.employeeName}</strong>
                        <span className="request-type">
                          {r.kind === "cuti" ? "Cuti" : "Lembur"}
                        </span>
                        <span className="request-site mono">
                          {r.site} · {SITES[r.site].city}
                          {multi ? ` · ${REGIONS[r.region].name}` : ""}
                        </span>
                      </div>
                      <p className="request-detail">{r.detail}</p>
                      <p className="request-reason">“{r.reason}”</p>
                      <span className="request-meta">Diajukan {r.submitted}</span>
                    </div>
                    <div className="request-actions">
                      {allowed ? (
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              onDecide(r.id, "approved");
                              notify(
                                `${r.kind === "cuti" ? "Cuti" : "Lembur"} ${r.employeeName} disetujui.`,
                                "success",
                              );
                            }}
                          >
                            <Icon name="check" size={15} />
                            Setujui
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              onDecide(r.id, "rejected");
                              notify(`Pengajuan ${r.employeeName} ditolak.`, "info");
                            }}
                          >
                            Tolak
                          </button>
                        </>
                      ) : (
                        <span className="request-locked">
                          <Icon name="shield" size={14} />
                          {r.kind === "cuti"
                            ? "Hanya HR Manager yang dapat menyetujui cuti."
                            : "Hanya Ops Lead / HR Manager yang dapat menyetujui lembur."}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {decided.length > 0 && (
            <div className="decided">
              <span className="micro-label">Diputuskan di sesi ini</span>
              <ul>
                {decided.map((r) => (
                  <li key={r.id}>
                    <Badge tone={r.status === "approved" ? "positive" : "danger"}>
                      {r.status === "approved" ? "Disetujui" : "Ditolak"}
                    </Badge>
                    <span>{r.employeeName}</span>
                    <span className="mono">
                      {r.kind === "cuti" ? "cuti" : "lembur"} · {r.site}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      {selected && (
        <EmployeeDrawer
          employee={selected}
          roleLabel={ROLES[user.role].label}
          canSeeSalary={caps.salary}
          isSelf={selected.id === user.employeeId}
          onClose={() => setSelected(null)}
        />
      )}
    </main>
  );
}

function EmployeeDrawer({
  employee,
  roleLabel,
  canSeeSalary,
  isSelf,
  onClose,
}: {
  employee: Employee;
  roleLabel: string;
  canSeeSalary: boolean;
  isSelf: boolean;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const days = contractDays(employee);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="emp-name"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="drawer-head">
          <span className="eyebrow">Detail karyawan · {roleLabel}</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Tutup detail" ref={closeRef}>
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className="drawer-person">
          <Avatar initials={initialsOf(employee.name)} region={employee.region} size="lg" />
          <div>
            <h2 id="emp-name">{employee.name}</h2>
            <p>
              {employee.position} · {employee.dept}
            </p>
            <span className="mono drawer-id">{employee.id}</span>
          </div>
        </div>

        <div className="drawer-badges">
          <Badge tone={STATUS_TONE[employee.status]}>{employee.status}</Badge>
          <Badge>
            {employee.site} · {SITES[employee.site].city}
          </Badge>
          <Badge tone={days !== null && days <= 90 ? "warning" : "neutral"}>
            {days === null ? "Kontrak tetap" : `${days} hari tersisa`}
          </Badge>
          {isSelf && <Badge tone="info">Akun Anda</Badge>}
        </div>

        <dl className="drawer-facts">
          <div>
            <dt>Email</dt>
            <dd>{employee.email}</dd>
          </div>
          <div>
            <dt>Bergabung</dt>
            <dd>{employee.joinDate}</dd>
          </div>
          <div>
            <dt>Berakhir kontrak</dt>
            <dd>{employee.contractEnd ?? "Tidak berakhir"}</dd>
          </div>
          <div>
            <dt>Kehadiran 30 hari</dt>
            <dd>{formatPct(employee.attendance * 100)}</dd>
          </div>
          <div>
            <dt>Lembur bulan ini</dt>
            <dd>{formatNum(employee.overtime)} jam</dd>
          </div>
          <div>
            <dt>Sisa cuti</dt>
            <dd>{employee.leaveBalance} hari</dd>
          </div>
        </dl>

        <div className="drawer-meter">
          <div className="drawer-meter-head">
            <span className="micro-label">Kehadiran</span>
            <span className="mono">{formatPct(employee.attendance * 100)}</span>
          </div>
          <span className="meter meter--lg">
            <span style={{ width: `${((employee.attendance - 0.85) / 0.15) * 100}%` }} />
          </span>
        </div>

        {canSeeSalary ? (
          <div className="salary-box">
            <span className="micro-label">Gaji pokok / bulan</span>
            <strong>{formatRp(employee.salary)}</strong>
            <span className="salary-note">Terlihat untuk peran {roleLabel}.</span>
          </div>
        ) : (
          <div className="salary-box salary-box--locked">
            <Icon name="shield" size={18} />
            <div>
              <strong>Data gaji disembunyikan</strong>
              <span className="salary-note">
                Peran {roleLabel} tidak memiliki kapabilitas <code>salary:read</code>.
              </span>
            </div>
          </div>
        )}

        <footer className="drawer-foot">
          <button type="button" className="btn btn-quiet" onClick={onClose}>
            Tutup
          </button>
        </footer>
      </aside>
    </div>
  );
}
