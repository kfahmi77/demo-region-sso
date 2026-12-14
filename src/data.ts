export type RegionId = "sulawesi" | "halmahera" | "jakarta";
export type RoleId = "HR_MANAGER" | "OPS_LEAD" | "HQ_ANALYST" | "GROUP_HR";
export type SiteId = "BPSP" | "MPS" | "TMS" | "KPI" | "BPN" | "HSM" | "JKT";
export type ServiceId = "hris" | "analytic";
export type Capability =
  | "salary"
  | "approveLeave"
  | "approveOvertime"
  | "exportData"
  | "payroll";

export interface Site {
  id: SiteId;
  city: string;
  region: RegionId;
}

export interface Region {
  id: RegionId;
  name: string;
  color: string;
  soft: string;
  sites: SiteId[];
}

export const REGIONS: Record<RegionId, Region> = {
  sulawesi: {
    id: "sulawesi",
    name: "Sulawesi",
    color: "#0f766e",
    soft: "#e3f3f0",
    sites: ["BPSP", "MPS", "TMS"],
  },
  halmahera: {
    id: "halmahera",
    name: "Halmahera",
    color: "#b45309",
    soft: "#fbeee0",
    sites: ["KPI", "BPN", "HSM"],
  },
  jakarta: {
    id: "jakarta",
    name: "Jakarta",
    color: "#3346c7",
    soft: "#e8eafb",
    sites: ["JKT"],
  },
};

export const ALL_SITES: SiteId[] = ["BPSP", "MPS", "TMS", "KPI", "BPN", "HSM", "JKT"];

export function scopeSites(regions: RegionId[]): SiteId[] {
  return regions.flatMap((r) => REGIONS[r].sites);
}

export function scopeName(regions: RegionId[]): string {
  return regions.length === 1 ? REGIONS[regions[0]].name : `${regions.length} region`;
}

export const SITES: Record<SiteId, Site> = {
  BPSP: { id: "BPSP", city: "Palu", region: "sulawesi" },
  MPS: { id: "MPS", city: "Makassar", region: "sulawesi" },
  TMS: { id: "TMS", city: "Manado", region: "sulawesi" },
  KPI: { id: "KPI", city: "Tobelo", region: "halmahera" },
  BPN: { id: "BPN", city: "Sofifi", region: "halmahera" },
  HSM: { id: "HSM", city: "Weda", region: "halmahera" },
  JKT: { id: "JKT", city: "Jakarta Selatan", region: "jakarta" },
};

export interface Role {
  id: RoleId;
  label: string;
  short: string;
  blurb: string;
}

export const ROLES: Record<RoleId, Role> = {
  HR_MANAGER: {
    id: "HR_MANAGER",
    label: "HR Manager",
    short: "HR",
    blurb: "Akses penuh HRIS wilayah: kontrak, gaji, dan persetujuan cuti.",
  },
  OPS_LEAD: {
    id: "OPS_LEAD",
    label: "Ops Lead",
    short: "OPS",
    blurb: "Fokus kehadiran & lembur unit. Data gaji disembunyikan.",
  },
  HQ_ANALYST: {
    id: "HQ_ANALYST",
    label: "HQ People Analyst",
    short: "HQ",
    blurb: "Analitik read-only dengan ekspor dan biaya SDM.",
  },
  GROUP_HR: {
    id: "GROUP_HR",
    label: "Group HR Director",
    short: "GROUP",
    blurb: "Akses lintas region: gaji, persetujuan, ekspor, dan analitik nasional.",
  },
};

export const CAPS: Record<RoleId, Record<Capability, boolean>> = {
  HR_MANAGER: {
    salary: true,
    approveLeave: true,
    approveOvertime: true,
    exportData: true,
    payroll: true,
  },
  OPS_LEAD: {
    salary: false,
    approveLeave: false,
    approveOvertime: true,
    exportData: false,
    payroll: false,
  },
  HQ_ANALYST: {
    salary: true,
    approveLeave: false,
    approveOvertime: false,
    exportData: true,
    payroll: true,
  },
  GROUP_HR: {
    salary: true,
    approveLeave: true,
    approveOvertime: true,
    exportData: true,
    payroll: true,
  },
};

export const CAPABILITY_LABEL: Record<Capability, string> = {
  salary: "Lihat data gaji",
  approveLeave: "Setujui cuti",
  approveOvertime: "Setujui lembur",
  exportData: "Ekspor data",
  payroll: "Lihat biaya SDM",
};

export interface DemoUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  password: string;
  role: RoleId;
  homeRegion: RegionId;
  regions: RegionId[];
  employeeId?: string;
  title: string;
}

export const DEMO_USERS: DemoUser[] = [
  {
    id: "usr_sul_01",
    name: "Rina Lestari",
    initials: "RL",
    email: "rina.lestari@tmi.co.id",
    password: "demo1234",
    role: "HR_MANAGER",
    homeRegion: "sulawesi",
    regions: ["sulawesi"],
    title: "HR Manager · Sulawesi",
  },
  {
    id: "usr_hal_01",
    name: "Aditya Nur Rahman",
    initials: "AR",
    email: "aditya.nur@tmi.co.id",
    password: "demo1234",
    role: "OPS_LEAD",
    homeRegion: "halmahera",
    regions: ["halmahera"],
    title: "Ops Lead · Halmahera",
  },
  {
    id: "usr_jkt_01",
    name: "Dewi Anggraini",
    initials: "DA",
    email: "dewi.anggraini@tmi.co.id",
    password: "demo1234",
    role: "HQ_ANALYST",
    homeRegion: "jakarta",
    regions: ["jakarta"],
    title: "HQ People Analyst · Jakarta",
  },
  {
    id: "usr_grp_01",
    name: "Nadia Prameswari",
    initials: "NP",
    email: "nadia.prameswari@tmi.co.id",
    password: "demo1234",
    role: "GROUP_HR",
    homeRegion: "jakarta",
    regions: ["sulawesi", "halmahera", "jakarta"],
    employeeId: "JKT-010",
    title: "Group HR Director · 3 region",
  },
];

export interface Session {
  user: DemoUser;
  issuedAt: number;
  expiresAt: number;
  sid: string;
  claims: Record<string, unknown>;
}

export function buildSession(user: DemoUser): Session {
  const issuedAt = Date.now();
  const expiresAt = issuedAt + 30 * 60 * 1000;
  const sid = Array.from({ length: 8 })
    .map(() => Math.floor(Math.random() * 16).toString(16))
    .join("");
  const sites = scopeSites(user.regions);
  const claims = {
    iss: "https://id.tmi.co.id",
    aud: ["hris", "analytic"],
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    home_region: user.homeRegion,
    regions: user.regions,
    sites,
    scope:
      user.regions.length > 1
        ? "all-regions"
        : `${user.regions[0]}:${sites.join(",")}`,
    ...(user.employeeId ? { emp_id: user.employeeId } : {}),
    amr: ["pwd", "totp"],
    sid,
    iat: Math.floor(issuedAt / 1000),
    exp: Math.floor(expiresAt / 1000),
  };
  return { user, issuedAt, expiresAt, sid, claims };
}

/* ------------------------------------------------------------------ */
/* People data                                                         */
/* ------------------------------------------------------------------ */

export type EmployeeStatus = "Tetap" | "Kontrak" | "Percobaan";

export interface Employee {
  id: string;
  name: string;
  email: string;
  site: SiteId;
  region: RegionId;
  position: string;
  dept: string;
  status: EmployeeStatus;
  joinDate: string;
  contractEnd: string | null;
  salary: number;
  attendance: number;
  overtime: number;
  leaveBalance: number;
}

type SitePlan = { site: SiteId; count: number };

const SITE_PLAN: SitePlan[] = [
  { site: "BPSP", count: 9 },
  { site: "MPS", count: 10 },
  { site: "TMS", count: 7 },
  { site: "KPI", count: 7 },
  { site: "BPN", count: 6 },
  { site: "HSM", count: 6 },
  { site: "JKT", count: 9 },
];

const FIRST = [
  "Rina", "Aditya", "Dewi", "Bagus", "Siti", "Andi", "Nurul", "Fajar", "Putri",
  "Rizky", "Maya", "Hendra", "Indah", "Yudi", "Agus", "Intan", "Bayu", "Wulan",
  "Arif", "Fitri", "Dimas", "Ayu", "Reza", "Nisa", "Taufik", "Sari", "Ilham",
  "Ratna", "Bima", "Citra", "Eko", "Hana", "Galih", "Mila", "Joko", "Sinta",
];

const LAST = [
  "Lestari", "Pratama", "Saputra", "Rahmawati", "Nugroho", "Hidayat",
  "Ramadhan", "Kusuma", "Wulandari", "Santoso", "Maulana", "Siregar", "Hasan",
  "Putra", "Simanjuntak", "Halim", "Manurung", "Latif", "Yusuf", "Prabowo",
];

const TRACKS: { dept: string; positions: [string, number][] }[] = [
  {
    dept: "Operasional",
    positions: [
      ["Supervisor Operasi", 14_500_000],
      ["Analis Operasi", 11_200_000],
      ["Mandor", 8_600_000],
      ["Operator Produksi", 6_900_000],
    ],
  },
  {
    dept: "Teknik",
    positions: [
      ["Supervisor Teknik", 15_800_000],
      ["Engineer Pemeliharaan", 12_600_000],
      ["Teknisi Mesin", 8_900_000],
    ],
  },
  {
    dept: "HSSE",
    positions: [
      ["Supervisor HSSE", 14_200_000],
      ["Inspector Keselamatan", 10_400_000],
      ["Officer HSSE", 8_200_000],
    ],
  },
  {
    dept: "SDM",
    positions: [
      ["HR Business Partner", 13_400_000],
      ["Payroll Officer", 9_600_000],
      ["Staf SDM", 7_800_000],
    ],
  },
  {
    dept: "Keuangan",
    positions: [
      ["Cost Controller", 12_800_000],
      ["Staf Akuntansi", 8_400_000],
    ],
  },
  {
    dept: "Logistik",
    positions: [
      ["Planner Logistik", 10_800_000],
      ["Staf Logistik", 7_600_000],
    ],
  },
];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const REGION_SEED: Record<RegionId, number> = {
  sulawesi: 41,
  halmahera: 97,
  jakarta: 23,
};

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function generateEmployees(): Employee[] {
  const rnd = mulberry32(20261214);
  const used = new Set<string>();
  const out: Employee[] = [];
  const TODAY = new Date("2026-12-14T00:00:00Z");
  const sequence: Record<SiteId, number> = {
    BPSP: 0, MPS: 0, TMS: 0, KPI: 0, BPN: 0, HSM: 0, JKT: 0,
  };

  const uniqueName = (): string => {
    for (let attempt = 0; attempt < 200; attempt++) {
      const name = `${FIRST[Math.floor(rnd() * FIRST.length)]} ${
        LAST[Math.floor(rnd() * LAST.length)]
      }`;
      if (!used.has(name)) {
        used.add(name);
        return name;
      }
    }
    return `Karyawan ${used.size + 1}`;
  };

  for (const plan of SITE_PLAN) {
    const region = SITES[plan.site].region;
    for (let i = 0; i < plan.count; i++) {
      sequence[plan.site] += 1;
      const track = TRACKS[Math.floor(rnd() * TRACKS.length)];
      const roll = rnd();
      const [position, base] =
        track.positions[roll < 0.3 ? 3 : roll < 0.65 ? 2 : roll < 0.9 ? 1 : 0] ??
        track.positions[track.positions.length - 1];
      const name = uniqueName();
      const statusRoll = rnd();
      const status: EmployeeStatus =
        statusRoll < 0.58 ? "Tetap" : statusRoll < 0.86 ? "Kontrak" : "Percobaan";
      const joinOffset = Math.floor(rnd() * 2400) + 90;
      const joinDate = new Date(TODAY.getTime() - joinOffset * 86400000);
      let contractEnd: string | null = null;
      if (status !== "Tetap") {
        const daysFromNow =
          status === "Kontrak"
            ? 40 + Math.floor(rnd() * 520)
            : 30 + Math.floor(rnd() * 180);
        contractEnd = isoDate(new Date(TODAY.getTime() + daysFromNow * 86400000));
      }
      out.push({
        id: `${plan.site}-${String(sequence[plan.site]).padStart(3, "0")}`,
        name,
        email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@tmi.co.id`,
        site: plan.site,
        region,
        position,
        dept: track.dept,
        status,
        joinDate: isoDate(joinDate),
        contractEnd,
        salary: Math.round((base * (0.92 + rnd() * 0.18)) / 50_000) * 50_000,
        attendance: Number((0.9 + rnd() * 0.09).toFixed(3)),
        overtime: Math.round(rnd() * 30),
        leaveBalance: Math.round(2 + rnd() * 14),
      });
    }
  }

  // Keep every region demo-relevant: at least one probation status and one
  // contract expiring inside the 90-day window.
  const expiryHorizon = TODAY.getTime() + 90 * 86400000;
  for (const region of ["sulawesi", "halmahera", "jakarta"] as RegionId[]) {
    const inRegion = out.filter((e) => e.region === region);
    if (!inRegion.some((e) => e.status === "Percobaan")) {
      const candidate = inRegion.find((e) => e.status === "Kontrak");
      if (candidate) candidate.status = "Percobaan";
    }
    if (
      !inRegion.some(
        (e) => e.contractEnd && new Date(e.contractEnd).getTime() <= expiryHorizon,
      )
    ) {
      const candidate = inRegion.find((e) => e.contractEnd);
      if (candidate) {
        candidate.contractEnd = isoDate(
          new Date(TODAY.getTime() + 68 * 86400000),
        );
      }
    }
  }

  return out;
}

export const EMPLOYEES: Employee[] = [
  ...generateEmployees(),
  {
    id: "JKT-010",
    name: "Nadia Prameswari",
    email: "nadia.prameswari@tmi.co.id",
    site: "JKT",
    region: "jakarta",
    position: "Group HR Director",
    dept: "SDM",
    status: "Tetap",
    joinDate: "2019-03-04",
    contractEnd: null,
    salary: 38_500_000,
    attendance: 0.972,
    overtime: 4,
    leaveBalance: 12,
  },
];

export interface EmployeeTotals {
  headcount: number;
  attendance: number;
  expiring: number;
  payroll: number;
  overtime: number;
  byStatus: Record<EmployeeStatus, number>;
  bySite: { site: SiteId; headcount: number; attendance: number; overtime: number }[];
}

const EXPIRY_HORIZON = new Date("2026-12-14T00:00:00Z").getTime() + 90 * 86400000;

export function totalsFor(employees: Employee[]): EmployeeTotals {
  const byStatus: Record<EmployeeStatus, number> = {
    Tetap: 0, Kontrak: 0, Percobaan: 0,
  };
  const siteMap = new Map<
    SiteId,
    { headcount: number; attendanceSum: number; overtime: number }
  >();
  let attendanceSum = 0;
  let expiring = 0;
  let payroll = 0;
  let overtime = 0;

  for (const e of employees) {
    byStatus[e.status] += 1;
    attendanceSum += e.attendance;
    payroll += e.salary;
    overtime += e.overtime;
    if (e.contractEnd && new Date(e.contractEnd).getTime() <= EXPIRY_HORIZON) {
      expiring += 1;
    }
    const cur = siteMap.get(e.site) ?? { headcount: 0, attendanceSum: 0, overtime: 0 };
    cur.headcount += 1;
    cur.attendanceSum += e.attendance;
    cur.overtime += e.overtime;
    siteMap.set(e.site, cur);
  }

  const bySite = [...siteMap.entries()]
    .map(([site, v]) => ({
      site,
      headcount: v.headcount,
      attendance: v.headcount ? v.attendanceSum / v.headcount : 0,
      overtime: v.overtime,
    }))
    .sort((a, b) => ALL_SITES.indexOf(a.site) - ALL_SITES.indexOf(b.site));

  return {
    headcount: employees.length,
    attendance: employees.length ? attendanceSum / employees.length : 0,
    expiring,
    payroll,
    overtime,
    byStatus,
    bySite,
  };
}

export interface TrendPoint {
  month: string;
  attendance: number;
  headcount: number;
  overtime: number;
}

const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

export function trendFor(region: RegionId, headcount: number): TrendPoint[] {
  const rnd = mulberry32(REGION_SEED[region] + headcount);
  let base = 0.935 + rnd() * 0.02;
  let hc = headcount - 3;
  return MONTHS.map((month, i) => {
    base = Math.min(0.985, Math.max(0.9, base + (rnd() - 0.45) * 0.012));
    hc = i === MONTHS.length - 1 ? headcount : hc + (rnd() < 0.45 ? 0 : 1);
    return {
      month,
      attendance: Number((base * 100).toFixed(1)),
      headcount: hc,
      overtime: Math.round(380 + rnd() * 420 + i * 18),
    };
  });
}

export const ATTRITION: Record<RegionId, number> = {
  sulawesi: 4.6,
  halmahera: 6.2,
  jakarta: 3.1,
};

export type RequestKind = "cuti" | "lembur";
export type RequestStatus = "pending" | "approved" | "rejected";

export interface ApprovalRequest {
  id: string;
  kind: RequestKind;
  employeeId: string;
  employeeName: string;
  site: SiteId;
  region: RegionId;
  submitted: string;
  detail: string;
  reason: string;
  status: RequestStatus;
}

const leaveDetails: [string, string, string][] = [
  ["21 Des – 23 Des 2026", "3 hari", "Cuti tahunan keluarga"],
  ["29 Des – 31 Des 2026", "3 hari", "Cuti tahunan akhir periode"],
  ["18 Des – 19 Des 2026", "2 hari", "Izin keluarga"],
  ["22 Des 2026", "1 hari", "Cuti tahunan"],
];

const overtimeDetails: [string, string, string][] = [
  ["10 Des 2026 · 18.00–23.00", "5 jam", "Penutupan laporan bulanan"],
  ["12 Des 2026 · 07.00–13.00", "6 jam", "Perbaikan unit pompa"],
  ["09 Des 2026 · 17.00–21.00", "4 jam", "Audit stok gudang"],
];

function makeInitialRequests(): ApprovalRequest[] {
  const pick = (site: SiteId, i: number) => {
    const atSite = EMPLOYEES.filter((e) => e.site === site);
    return atSite[i % atSite.length];
  };

  const items: {
    kind: RequestKind;
    site: SiteId;
    employeeIdx: number;
    detail: [string, string, string];
    submitted: string;
  }[] = [
    { kind: "cuti", site: "BPSP", employeeIdx: 2, detail: leaveDetails[0], submitted: "13 Des 2026" },
    { kind: "cuti", site: "MPS", employeeIdx: 3, detail: leaveDetails[1], submitted: "12 Des 2026" },
    { kind: "lembur", site: "TMS", employeeIdx: 1, detail: overtimeDetails[0], submitted: "11 Des 2026" },
    { kind: "cuti", site: "KPI", employeeIdx: 1, detail: leaveDetails[2], submitted: "13 Des 2026" },
    { kind: "lembur", site: "BPN", employeeIdx: 2, detail: overtimeDetails[1], submitted: "12 Des 2026" },
    { kind: "lembur", site: "HSM", employeeIdx: 0, detail: overtimeDetails[2], submitted: "10 Des 2026" },
    { kind: "cuti", site: "JKT", employeeIdx: 3, detail: leaveDetails[3], submitted: "13 Des 2026" },
  ];

  return items.map((item, idx) => {
    const employee = pick(item.site, item.employeeIdx);
    return {
      id: `req_${String(idx + 1).padStart(3, "0")}`,
      kind: item.kind,
      employeeId: employee.id,
      employeeName: employee.name,
      site: employee.site,
      region: employee.region,
      submitted: item.submitted,
      detail: `${item.detail[0]} · ${item.detail[1]}`,
      reason: item.detail[2],
      status: "pending",
    };
  });
}

export const INITIAL_REQUESTS: ApprovalRequest[] = makeInitialRequests();

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

const rp = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});
const num = new Intl.NumberFormat("id-ID");
const pct = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const formatRp = (v: number) => rp.format(v);
export const formatNum = (v: number) => num.format(v);
export const formatPct = (v: number) => `${pct.format(v)}%`;

export function formatCompactRp(v: number): string {
  if (v >= 1_000_000_000) return `Rp ${pct.format(v / 1_000_000_000)} M`;
  if (v >= 1_000_000) return `Rp ${pct.format(v / 1_000_000)} jt`;
  return rp.format(v);
}

export function contractDays(employee: Employee): number | null {
  if (!employee.contractEnd) return null;
  return Math.ceil(
    (new Date(employee.contractEnd).getTime() -
      new Date("2026-12-14T00:00:00Z").getTime()) /
      86400000,
  );
}
