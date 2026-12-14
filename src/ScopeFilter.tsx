import {
  EMPLOYEES,
  REGIONS,
  formatNum,
  type RegionId,
  type SiteId,
} from "./data";
import { Segmented } from "./ui";

export function ScopeFilterBar({
  regions,
  regionFilter,
  siteFilter,
  visibleCount,
  onRegion,
  onSite,
}: {
  regions: RegionId[];
  regionFilter: RegionId | "all";
  siteFilter: SiteId | "all";
  visibleCount: number;
  onRegion: (region: RegionId | "all") => void;
  onSite: (site: SiteId | "all") => void;
}) {
  const accessible = EMPLOYEES.filter((e) => regions.includes(e.region));
  const unitCount = regions.reduce((n, r) => n + REGIONS[r].sites.length, 0);
  if (unitCount <= 1) return null;
  const multi = regions.length > 1;
  const regionScoped =
    regionFilter === "all"
      ? accessible
      : accessible.filter((e) => e.region === regionFilter);
  const showUnits = !multi || regionFilter !== "all";
  const unitSites =
    regionFilter === "all"
      ? regions.flatMap((r) => REGIONS[r].sites)
      : REGIONS[regionFilter].sites;
  const resultLabel = `${formatNum(visibleCount)} dari ${formatNum(accessible.length)} karyawan`;

  return (
    <section className="card filter-bar" aria-label="Filter region dan unit">
      {multi && (
        <div className="filter-line">
          <span className="micro-label">Region</span>
          <Segmented
            label="Filter region"
            value={regionFilter}
            onChange={(id) => onRegion(id as RegionId | "all")}
            options={[
              { id: "all", label: "Semua region", meta: String(accessible.length) },
              ...regions.map((r) => ({
                id: r,
                label: REGIONS[r].name,
                meta: String(accessible.filter((e) => e.region === r).length),
                dot: REGIONS[r].color,
              })),
            ]}
          />
          {!showUnits && <span className="result-count">{resultLabel}</span>}
        </div>
      )}
      {showUnits && (
        <div className="filter-line">
          <span className="micro-label">Unit</span>
          <Segmented
            label="Filter unit"
            value={siteFilter}
            onChange={(id) => onSite(id as SiteId | "all")}
            options={[
              { id: "all", label: "Semua unit", meta: String(regionScoped.length) },
              ...unitSites.map((s) => ({
                id: s,
                label: s,
                meta: String(regionScoped.filter((e) => e.site === s).length),
              })),
            ]}
          />
          <span className="result-count">{resultLabel}</span>
        </div>
      )}
    </section>
  );
}
