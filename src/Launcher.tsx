import {
  ATTRITION,
  CAPS,
  EMPLOYEES,
  REGIONS,
  ROLES,
  formatNum,
  formatPct,
  scopeName,
  scopeSites,
  totalsFor,
  type ApprovalRequest,
  type RoleId,
  type ServiceId,
  type Session,
} from "./data";
import { Badge, CapabilityList, Icon, ScopeChip, ScopeDots } from "./ui";

function hrisBlurb(role: RoleId): string {
  if (role === "GROUP_HR")
    return "Direktori lintas region, persetujuan semua unit, gaji, dan ekspor nasional.";
  if (role === "HR_MANAGER")
    return "Direktori, kontrak, gaji, dan persetujuan cuti dalam satu meja kerja.";
  if (role === "OPS_LEAD")
    return "Kehadiran dan lembur unit. Kolom gaji disembunyikan sesuai kebijakan peran.";
  return "Direktori dan kontrak read-only. Aksi persetujuan dinonaktifkan untuk analis HQ.";
}

function analyticBlurb(role: RoleId): string {
  if (role === "GROUP_HR")
    return "Bandingkan tiga region: headcount, kehadiran, lembur, dan biaya SDM nasional.";
  if (role === "HR_MANAGER")
    return "Tren kehadiran, komposisi kontrak, lembur, dan biaya SDM wilayah.";
  if (role === "OPS_LEAD")
    return "Kehadiran dan lembur per unit; biaya SDM tidak termasuk cakupan Anda.";
  return "Analitik independen dengan ekspor laporan dan biaya SDM.";
}

export function Launcher({
  session,
  requests,
  onOpen,
  onShowSession,
}: {
  session: Session;
  requests: ApprovalRequest[];
  onOpen: (service: ServiceId) => void;
  onShowSession: () => void;
}) {
  const user = session.user;
  const regions = user.regions;
  const sites = scopeSites(regions);
  const multi = regions.length > 1;
  const home = REGIONS[user.homeRegion];
  const scoped = EMPLOYEES.filter((e) => regions.includes(e.region));
  const totals = totalsFor(scoped);
  const pending = requests.filter(
    (r) => regions.includes(r.region) && r.status === "pending",
  ).length;
  const firstName = user.name.split(" ")[0];
  const caps = CAPS[user.role];
  const selfRecord = user.employeeId
    ? EMPLOYEES.find((e) => e.id === user.employeeId)
    : undefined;
  const attrition =
    regions.reduce(
      (sum, r) =>
        sum + ATTRITION[r] * EMPLOYEES.filter((e) => e.region === r).length,
      0,
    ) / Math.max(totals.headcount, 1);

  const tiles: {
    id: ServiceId;
    title: string;
    index: string;
    icon: "users" | "chart";
    blurb: string;
    stats: { value: string; label: string }[];
    cta: string;
  }[] = [
    {
      id: "hris",
      title: "HRIS",
      index: "Layanan 01",
      icon: "users",
      blurb: hrisBlurb(user.role),
      stats: [
        { value: formatNum(totals.headcount), label: "karyawan" },
        { value: formatNum(pending), label: "persetujuan" },
      ],
      cta: "Buka HRIS",
    },
    {
      id: "analytic",
      title: "Analytic",
      index: "Layanan 02",
      icon: "chart",
      blurb: analyticBlurb(user.role),
      stats: [
        { value: formatPct(totals.attendance * 100), label: "kehadiran" },
        { value: `${formatNum(totals.overtime)} jam`, label: "lembur / bln" },
      ],
      cta: "Buka Analytic",
    },
  ];

  return (
    <main className="page launcher">
      <header className="launcher-head">
        <p className="eyebrow">
          <ScopeDots regions={regions} />
          {scopeName(regions)} · workspace
        </p>
        <h1>Selamat datang, {firstName}.</h1>
        <p className="page-sub">
          Anda masuk lewat SSO sebagai <strong>{ROLES[user.role].label}</strong>. Kedua
          layanan berbagi sesi ini, dengan cakupan{" "}
          <strong>
            {sites.length} unit
            {multi ? ` di ${regions.length} region` : ` di ${home.name}`}
          </strong>
          {multi ? ` — ${regions.map((r) => REGIONS[r].name).join(", ")}.` : "."}
        </p>
        <div className="launcher-scope">
          <ScopeChip regions={regions} sites={!multi} />
          <Badge tone="info">{ROLES[user.role].label}</Badge>
          <span className="mono scope-tenant">
            tenant: {multi ? "all-regions" : home.id}
          </span>
          {multi && (
            <span className="launcher-scope-sites mono">{sites.join(" · ")}</span>
          )}
        </div>
      </header>

      <div className="launcher-grid">
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            className={`svc-tile svc-tile--${tile.id}`}
            onClick={() => onOpen(tile.id)}
          >
            <span className="svc-top">
              <span className="svc-icon">
                <Icon name={tile.icon} size={22} />
              </span>
              <span className="svc-index">{tile.index}</span>
            </span>
            <span className="svc-title">
              {tile.title}
              <Icon name="arrow" size={20} />
            </span>
            <span className="svc-blurb">{tile.blurb}</span>
            <span className="svc-stats">
              {tile.stats.map((s) => (
                <span key={s.label} className="svc-stat">
                  <strong>{s.value}</strong>
                  <small>{s.label}</small>
                </span>
              ))}
            </span>
            <span className="svc-foot">
              <span className="svc-cta">{tile.cta}</span>
              <span className="svc-perm">
                {tile.id === "hris" && !caps.approveLeave && !caps.approveOvertime
                  ? "read-only"
                  : caps.salary
                    ? "akses penuh"
                    : "akses terbatas"}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="launcher-lower">
        <section className="card access-card" aria-labelledby="access-title">
          <header className="card-head">
            <div>
              <h2 id="access-title">Kapabilitas peran</h2>
              <p className="card-sub">ditentukan per peran — tanpa perlu pindah akun</p>
            </div>
            <span className="card-kicker mono">{user.role}</span>
          </header>
          <CapabilityList role={user.role} />
          <p className="card-note">
            <Icon name="shield" size={15} />
            Hak akses melekat pada peran di token. API menolak permintaan di luar
            cakupan, bukan hanya menyembunyikan tombol.
          </p>
        </section>

        <section className="card session-card" aria-labelledby="session-title">
          <header className="card-head">
            <div>
              <h2 id="session-title">Sesi tunggal</h2>
              <p className="card-sub">satu login untuk dua layanan</p>
            </div>
            <span className="badge badge--positive">Aktif</span>
          </header>
          <dl className="mini-facts">
            <div>
              <dt>Penyedia</dt>
              <dd className="mono">id.tmi.co.id</dd>
            </div>
            <div>
              <dt>Region claim</dt>
              <dd className="mono">
                {multi ? `${regions.length} region` : user.homeRegion}
              </dd>
            </div>
            <div>
              <dt>Unit ({sites.length})</dt>
              <dd className="mono mini-facts-sites">{sites.join(" · ")}</dd>
            </div>
            <div>
              <dt>Attrition 12 bln</dt>
              <dd>{formatPct(attrition)}</dd>
            </div>
          </dl>
          {selfRecord && (
            <div className="self-record">
              <span className="micro-label">Profil kepegawaian Anda</span>
              <strong>
                {selfRecord.position} · {selfRecord.site}
              </strong>
              <span className="mono">
                {selfRecord.id} · {selfRecord.status} · bergabung {selfRecord.joinDate}
              </span>
            </div>
          )}
          <button type="button" className="btn btn-quiet btn-block" onClick={onShowSession}>
            <Icon name="shield" size={16} />
            Lihat klaim & cakupan
          </button>
        </section>
      </div>

      <p className="launcher-foot">
        Demo 4 peran — Rina (Sulawesi · HR), Aditya (Halmahera · Ops), Dewi (Jakarta ·
        HQ), Nadia (Jakarta · Group HR, 3 region). Keluar lewat menu akun untuk berganti.
      </p>
    </main>
  );
}
