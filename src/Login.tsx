import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEMO_USERS,
  REGIONS,
  ROLES,
  buildSession,
  scopeName,
  scopeSites,
  type DemoUser,
  type Session,
} from "./data";
import { Avatar, Icon, Logo } from "./ui";

function wait(ms: number): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  setTimeout(resolve, ms);
  return promise;
}

const FLOW_STEPS = [
  "Otorisasi OIDC + PKCE",
  "Verifikasi MFA (TOTP)",
  "Penerbitan token akses",
  "Sesi wilayah aktif",
];

export function Login({ onAuthenticated }: { onAuthenticated: (s: Session) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [flowUser, setFlowUser] = useState<DemoUser | null>(null);
  const [step, setStep] = useState(0);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const startFlow = (user: DemoUser) => {
    setError(null);
    setFlowUser(user);
    setStep(0);
    const delays = [380, 440, 400, 360];
    void (async () => {
      for (let i = 0; i < FLOW_STEPS.length; i++) {
        await wait(delays[i]);
        if (!alive.current) return;
        setStep(i + 1);
      }
      await wait(280);
      if (alive.current) onAuthenticated(buildSession(user));
    })();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const user = DEMO_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase(),
    );
    if (!user) {
      setError("Email tidak terdaftar pada direktori SSO demo. Pilih salah satu akun di bawah.");
      return;
    }
    if (password !== user.password) {
      setError("Kata sandi salah. Kata sandi demo untuk semua akun: demo1234");
      return;
    }
    startFlow(user);
  };

  return (
    <main className="auth">
      <section className="auth-art" aria-label="Tentang TMI">
        <div className="auth-art-grid" aria-hidden="true" />
        <div className="auth-art-top">
          <Logo onDark />
          <span className="auth-art-badge">
            <Icon name="shield" size={14} />
            SSO · OIDC
          </span>
        </div>

        <div className="auth-art-copy">
          <p className="auth-kicker">People platform · Nusantara</p>
          <h1>
            Satu identitas.
            <br />
            Tiga wilayah.
            <br />
            <span className="auth-em">Dua layanan.</span>
          </h1>
          <p className="auth-lede">
            HRIS dan Analytic berbagi satu sesi. Cakupan data mengikuti region yang
            tertera di token — bukan pilihan menu.
          </p>
        </div>

        <ul className="auth-regions">
          {Object.values(REGIONS).map((r) => (
            <li key={r.id}>
              <span className="auth-region-dot" style={{ background: r.color }} />
              <span className="auth-region-name">{r.name}</span>
              <span className="auth-region-sites">{r.sites.join(" · ")}</span>
            </li>
          ))}
        </ul>

        <div className="auth-art-foot">
          <span>OIDC + PKCE</span>
          <span>MFA</span>
          <span>Token 30 menit</span>
          <span>Audit log</span>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-mobile-brand">
          <Logo />
        </div>
        <div className="auth-card">
          <header className="auth-head">
            <p className="eyebrow">TMI ID · SSO</p>
            <h2>Masuk ke workspace</h2>
            <p className="auth-sub">
              Gunakan akun perusahaan. Anda akan diarahkan ke penyedia identitas.
            </p>
          </header>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <label className="field">
              <span>Email perusahaan</span>
              <input
                type="email"
                name="email"
                autoComplete="username"
                placeholder="nama@tmi.co.id"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
              />
            </label>
            <label className="field">
              <span>Kata sandi</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="demo1234"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
              />
            </label>
            {error && (
              <p className="form-error" role="alert">
                <Icon name="alert" size={15} />
                {error}
              </p>
            )}
            <button type="submit" className="btn btn-primary btn-block">
              Lanjutkan dengan SSO
              <Icon name="arrow" size={17} />
            </button>
          </form>

          <div className="auth-sep">
            <span>Akun demo</span>
          </div>

          <div className="account-list">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                className="account"
                onClick={() => {
                  setEmail(u.email);
                  setPassword(u.password);
                  setError(null);
                }}
              >
                <Avatar initials={u.initials} region={u.homeRegion} />
                <span className="account-main">
                  <span className="account-name">{u.name}</span>
                  <span className="account-meta">
                    {ROLES[u.role].label} · {scopeName(u.regions)}
                  </span>
                </span>
                <span className="account-sites">
                  {u.regions.length > 1
                    ? `${scopeSites(u.regions).length} unit`
                    : scopeSites(u.regions).join(" · ")}
                </span>
                <Icon name="arrow" size={16} className="account-arrow" />
              </button>
            ))}
          </div>

          <p className="auth-note">
            <Icon name="info" size={14} />
            <span>
              Demo interaktif — data fiktif, autentikasi disimulasikan di browser.
              Kata sandi semua akun: <code>demo1234</code>
            </span>
          </p>
        </div>
      </section>

      {flowUser && (
        <div className="sso-overlay" role="dialog" aria-modal="true" aria-label="Proses login SSO">
          <div className="sso-card">
            <div className="sso-head">
              <span className="sso-lock">
                <Icon name="shield" size={18} />
              </span>
              <div>
                <span className="sso-domain">id.tmi.co.id</span>
                <span className="sso-title">Mengamankan sesi</span>
              </div>
              <span className="sso-spinner" aria-hidden="true" />
            </div>
            <div className="sso-user">
              <Avatar initials={flowUser.initials} region={flowUser.homeRegion} size="sm" />
              <span>{flowUser.name}</span>
              <span className="sso-user-email">{flowUser.email}</span>
            </div>
            <ol className="sso-steps">
              {FLOW_STEPS.map((label, i) => {
                const done = step > i;
                const active = step === i;
                return (
                  <li
                    key={label}
                    className={done ? "sso-step sso-step--done" : active ? "sso-step sso-step--active" : "sso-step"}
                  >
                    <span className="sso-step-mark" aria-hidden="true">
                      {done ? <Icon name="check" size={12} strokeWidth={2.6} /> : null}
                      {active ? <span className="sso-step-pulse" /> : null}
                    </span>
                    <span>{label}</span>
                    <span className="sso-step-state">{done ? "selesai" : active ? "berjalan" : "menunggu"}</span>
                  </li>
                );
              })}
            </ol>
            <p className="sso-foot">
              Cakupan: <strong>{scopeName(flowUser.regions)}</strong> ·{" "}
              {scopeSites(flowUser.regions).join(" · ")}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
