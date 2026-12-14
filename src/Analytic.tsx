import {
  ATTRITION,
  CAPS,
  EMPLOYEES,
  REGIONS,
  ROLES,
  SITES,
  formatCompactRp,
  formatNum,
  formatPct,
  scopeName,
  scopeSites,
  totalsFor,
  trendFor,
  type RegionId,
  type Session,
  type SiteId,
} from "./data";
import { ScopeFilterBar } from "./ScopeFilter";
import { BarChart, DonutChart, LineChart } from "./charts";
import { Badge, Icon, ScopeDots, Stat } from "./ui";

const SITE_SHADES: Record<RegionId, string[]> = {
  sulawesi: ["#0b5f59", "#178a80", "#52b5a9"],
  halmahera: ["#8f4207", "#b45309", "#d98c45"],
  jakarta: ["#3346c7"],
};

export function Analytic({
  session,
  regionFilter,
  siteFilter,
  onRegionFilter,
  onSiteFilter,
  onDrillSite,
  notify,
}: {
  session: Session;
  regionFilter: RegionId | "all";
  siteFilter: SiteId | "all";
  onRegionFilter: (region: RegionId | "all") => void;
  onSiteFilter: (site: SiteId | "all") => void;
  onDrillSite: (site: SiteId) => void;
  notify: (message: string, tone?: "success" | "danger" | "info") => void;
}) {
  const user = session.user;
  const regions = user.regions;
  const sites = scopeSites(regions);
  const multi = regions.length > 1;
  const caps = CAPS[user.role];
  const accessible = EMPLOYEES.filter((e) => regions.includes(e.region));
  const scoped = accessible.filter(
    (e) =>
      (regionFilter === "all" || e.region === regionFilter) &&
      (siteFilter === "all" || e.site === siteFilter),
  );
  const totals = totalsFor(scoped);
  const activeRegions = regions.filter((r) =>
    scoped.some((e) => e.region === r),
  );
  const activeCounts = activeRegions.map(
    (r) => scoped.filter((e) => e.region === r).length,
  );
  const crossRegion = activeRegions.length > 1;
  const scopeText =
    siteFilter !== "all"
      ? `unit ${siteFilter} · ${REGIONS[SITES[siteFilter].region].name}`
      : regionFilter !== "all"
        ? `${REGIONS[regionFilter].name} · ${REGIONS[regionFilter].sites.length} unit`
        : multi
          ? `${sites.length} unit lintas ${regions.length} region`
          : `${sites.length} unit`;
  const lineColor =
    activeRegions.length === 1 ? REGIONS[activeRegions[0]].color : "#101828";

  const series = activeRegions.map((r, i) => trendFor(r, activeCounts[i]));
  const trendBase = crossRegion
    ? series[0].map((point, i) => ({
        month: point.month,
        attendance: Number(
          (
            series.reduce(
              (sum, s, j) => sum + s[i].attendance * activeCounts[j],
              0,
            ) / Math.max(scoped.length, 1)
          ).toFixed(1),
        ),
        headcount: series.reduce((sum, s) => sum + s[i].headcount, 0),
        overtime: series.reduce((sum, s) => sum + s[i].overtime, 0),
      }))
    : series[0];
  const trendShift =
    totals.attendance * 100 - trendBase[trendBase.length - 1].attendance;
  const trend = trendBase.map((point) => ({
    ...point,
    attendance: Number((point.attendance + trendShift).toFixed(1)),
  }));
  const attrition =
    activeRegions.reduce(
      (sum, r, i) => sum + ATTRITION[r] * activeCounts[i],
      0,
    ) / Math.max(totals.headcount, 1);
  const colorForSite = (site: SiteId) => {
    const local = SITES[site].region;
    const idx = REGIONS[local].sites.indexOf(site);
    return SITE_SHADES[local][idx % SITE_SHADES[local].length];
  };

  const lowest = [...totals.bySite].sort((a, b) => a.attendance - b.attendance)[0];
  const busiest = [...totals.bySite].sort((a, b) => b.overtime - a.overtime)[0];
  const singleUnit = totals.bySite.length === 1;
  const nextExpiry = scoped
    .filter((e) => e.contractEnd)
    .sort((a, b) => (a.contractEnd ?? "").localeCompare(b.contractEnd ?? ""))[0];

  const siteMeta = (site: SiteId) =>
    multi
      ? `${SITES[site].city} · ${REGIONS[SITES[site].region].name}`
      : SITES[site].city;

  const barData = totals.bySite.map((s) => ({
    label: s.site,
    value: s.headcount,
    meta: siteMeta(s.site),
    color: colorForSite(s.site),
  }));

  const overtimeData = totals.bySite.map((s) => ({
    label: s.site,
    value: s.overtime,
    meta: `${siteMeta(s.site)} · jam / bulan`,
    color: colorForSite(s.site),
  }));

  const exportSummary = () => {
    const header = [
      "Unit",
      "Kota",
      ...(multi ? ["Region"] : []),
      "Headcount",
      "Kehadiran (%)",
      "Lembur (jam)",
      ...(caps.payroll ? ["Biaya SDM (IDR)"] : []),
    ];
    const lines = totals.bySite.map((s) => {
      const payroll = scoped
        .filter((e) => e.site === s.site)
        .reduce((sum, e) => sum + e.salary, 0);
      return [
        s.site,
        SITES[s.site].city,
        ...(multi ? [REGIONS[SITES[s.site].region].name] : []),
        s.headcount,
        (s.attendance * 100).toFixed(1),
        s.overtime,
        ...(caps.payroll ? [payroll] : []),
      ].join(",");
    });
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
    a.download = `analytic-${scopeSlug}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Ringkasan analytic diekspor ke CSV.", "success");
  };

  return (
    <main className="page">
      <header className="page-head">
        <div>
          <p className="eyebrow">
            <ScopeDots regions={regions} />
            People analytics · {scopeName(regions)}
          </p>
          <h1>Analytic</h1>
          <p className="page-sub">
            {formatNum(totals.headcount)} karyawan di {scopeText} · periode Jul–Des
            2026
          </p>
        </div>
        <div className="page-aside">
          <Badge tone="info">{ROLES[user.role].label}</Badge>
          <button
            type="button"
            className="btn btn-quiet btn-sm"
            onClick={exportSummary}
            disabled={!caps.exportData}
            title={caps.exportData ? "Ekspor ringkasan per unit" : "Peran Anda tidak memiliki izin ekspor"}
          >
            <Icon name="download" size={15} />
            Ekspor ringkasan
          </button>
        </div>
      </header>

      <div className="stat-grid">
        <Stat
          label="Headcount"
          value={formatNum(totals.headcount)}
          hint={`${totals.bySite.length} unit${crossRegion ? ` · ${activeRegions.length} region` : ""}`}
          icon="users"
        />
        <Stat
          label="Kehadiran"
          value={formatPct(totals.attendance * 100)}
          hint={crossRegion ? "rata-rata lintas region · 30 hari" : "rata-rata cakupan · 30 hari"}
          icon="check"
          accent={lineColor}
        />
        <Stat
          label="Lembur bulan ini"
          value={`${formatNum(totals.overtime)} jam`}
          hint={`tertinggi: ${busiest.site}`}
          icon="clock"
        />
        <Stat
          label="Attrition 12 bulan"
          value={formatPct(attrition)}
          hint={crossRegion ? "tertimbang headcount" : "rolling · voluntary"}
          icon="chart"
        />
        {caps.payroll && (
          <Stat
            label="Biaya SDM / bulan"
            value={formatCompactRp(totals.payroll)}
            hint={`${formatCompactRp(totals.payroll / totals.headcount)} per karyawan`}
            icon="chart"
          />
        )}
      </div>

      <ScopeFilterBar
        regions={regions}
        regionFilter={regionFilter}
        siteFilter={siteFilter}
        visibleCount={totals.headcount}
        onRegion={onRegionFilter}
        onSite={onSiteFilter}
      />

      {!caps.payroll && (
        <div className="notice">
          <Icon name="shield" size={16} />
          <span>
            <strong>Biaya SDM tidak ditampilkan</strong> untuk peran{" "}
            {ROLES[user.role].label}. Data tetap dihitung di API dan hanya dikirim ke
            peran yang berhak.
          </span>
        </div>
      )}

      <div className="chart-grid">
        <section className="card chart-card" aria-labelledby="chart-headcount">
          <header className="chart-head">
            <div>
              <h2 id="chart-headcount">Headcount per unit</h2>
              <p className="card-sub">distribusi karyawan aktif</p>
            </div>
            <span className="chart-tag mono">{totals.bySite.length} unit</span>
          </header>
          <BarChart
            data={barData}
            formatValue={formatNum}
            onSelect={(i) => onDrillSite(totals.bySite[i].site)}
          />
          {crossRegion && (
            <ul className="region-legend" aria-label="Legenda region">
              {activeRegions.map((r) => (
                <li key={r}>
                  <span className="legend-dot" style={{ background: REGIONS[r].color }} />
                  {REGIONS[r].name}
                </li>
              ))}
            </ul>
          )}
          <p className="chart-foot">
            <Icon name="info" size={14} /> Klik unit untuk membuka HRIS dengan filter
            unit tersebut.
          </p>
        </section>

        <section className="card chart-card" aria-labelledby="chart-attendance">
          <header className="chart-head">
            <div>
              <h2 id="chart-attendance">Tren kehadiran</h2>
              <p className="card-sub">
                6 bulan terakhir · %{crossRegion ? " · agregat tertimbang" : ""}
              </p>
            </div>
            <Badge tone="positive">stabil</Badge>
          </header>
          <LineChart
            points={trend.map((t) => ({ label: t.month, value: t.attendance }))}
            formatValue={(v) => formatPct(v)}
            color={lineColor}
          />
          <p className="chart-foot">
            <Icon name="info" size={14} /> Arahkan kursor ke titik untuk membaca nilai
            per bulan.
          </p>
        </section>

        <section className="card chart-card" aria-labelledby="chart-overtime">
          <header className="chart-head">
            <div>
              <h2 id="chart-overtime">Lembur per unit</h2>
              <p className="card-sub">akumulasi jam · bulan ini</p>
            </div>
            <span className="chart-tag mono">{formatNum(totals.overtime)} jam</span>
          </header>
          <BarChart data={overtimeData} formatValue={formatNum} />
          <p className="chart-foot">
            <Icon name="info" size={14} /> Lembur tertinggi di {busiest.site} —{" "}
            {formatNum(busiest.overtime)} jam.
          </p>
        </section>

        <section className="card chart-card" aria-labelledby="chart-composition">
          <header className="chart-head">
            <div>
              <h2 id="chart-composition">Komposisi status</h2>
              <p className="card-sub">karyawan aktif</p>
            </div>
            <span className="chart-tag mono">Des 2026</span>
          </header>
          <DonutChart
            centerLabel="karyawan"
            centerValue={formatNum(totals.headcount)}
            segments={[
              { label: "Tetap", value: totals.byStatus.Tetap, color: "#1f2a37" },
              { label: "Kontrak", value: totals.byStatus.Kontrak, color: "#8b98a9" },
              { label: "Percobaan", value: totals.byStatus.Percobaan, color: "#c7a55a" },
            ]}
          />
          <p className="chart-foot">
            <Icon name="info" size={14} /> {totals.expiring} kontrak berakhir dalam 90
            hari.
          </p>
        </section>
      </div>

      <section className="card insight-card" aria-labelledby="insight-title">
        <header className="chart-head">
          <div>
            <h2 id="insight-title">{crossRegion ? "Insight nasional" : "Insight wilayah"}</h2>
            <p className="card-sub">
              dibangkitkan dari data {scopeText} — bukan benchmark eksternal
            </p>
          </div>
          <span className="chart-tag mono">otomatis</span>
        </header>
        <div className="insight-grid">
          <div className="insight">
            <span className="micro-label">
              {singleUnit ? "Kehadiran unit" : "Kehadiran terendah"}
            </span>
            <strong>
              {lowest.site} · {formatPct(lowest.attendance * 100)}
            </strong>
            <p>
              {singleUnit ? (
                <>
                  {siteMeta(lowest.site)} · rata-rata 30 hari pada unit ini.
                </>
              ) : (
                <>
                  {siteMeta(lowest.site)} —{" "}
                  {formatPct((totals.attendance - lowest.attendance) * 100)} di bawah
                  rata-rata {multi ? "cakupan" : "wilayah"}.
                </>
              )}
            </p>
          </div>
          <div className="insight">
            <span className="micro-label">Kontrak berakhir</span>
            <strong>{totals.expiring} karyawan ≤ 90 hari</strong>
            <p>
              Terdekat: {nextExpiry?.name ?? "—"} (
              {nextExpiry
                ? `${nextExpiry.site}${multi ? `, ${REGIONS[nextExpiry.region].name}` : ""}`
                : "—"}
              ) pada {nextExpiry?.contractEnd ?? "—"}.
            </p>
          </div>
          <div className="insight">
            <span className="micro-label">
              {singleUnit ? "Beban lembur unit" : "Beban lembur"}
            </span>
            <strong>
              {busiest.site} · {formatNum(busiest.overtime)} jam
            </strong>
            <p>
              {singleUnit ? (
                <>{siteMeta(busiest.site)} · total bulan ini.</>
              ) : (
                <>
                  {Math.round(
                    (busiest.overtime / Math.max(totals.overtime, 1)) * 100,
                  )}
                  % dari total lembur {multi ? "cakupan" : "wilayah"} bulan ini.
                </>
              )}
            </p>
          </div>
          {caps.payroll ? (
            <div className="insight">
              <span className="micro-label">Efisiensi biaya</span>
              <strong>{formatCompactRp(totals.payroll / totals.headcount)} / karyawan</strong>
              <p>
                Total {formatCompactRp(totals.payroll)} per bulan untuk{" "}
                {totals.headcount} karyawan.
              </p>
            </div>
          ) : (
            <div className="insight insight--muted">
              <span className="micro-label">Efisiensi biaya</span>
              <strong>Terbatas peran</strong>
              <p>Biaya SDM tidak termasuk kapabilitas peran Anda.</p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
