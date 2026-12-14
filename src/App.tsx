import { useCallback, useEffect, useState } from "react";
import {
  INITIAL_REQUESTS,
  SITES,
  type ApprovalRequest,
  type RegionId,
  type ServiceId,
  type Session,
  type SiteId,
} from "./data";
import { Analytic } from "./Analytic";
import { Hris } from "./Hris";
import { Launcher } from "./Launcher";
import { Login } from "./Login";
import { SessionModal, Shell } from "./Shell";
import { Icon } from "./ui";

const SESSION_KEY = "tmi.session.v1";
const SERVICE_KEY = "tmi.service.v1";
type Tone = "success" | "danger" | "info";

function restoreSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    if (
      !parsed?.user ||
      parsed.expiresAt < Date.now() ||
      !Array.isArray(parsed.user.regions) ||
      parsed.user.regions.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function restoreService(hasSession: boolean): ServiceId | null {
  if (!hasSession) return null;
  const raw = sessionStorage.getItem(SERVICE_KEY);
  return raw === "hris" || raw === "analytic" ? raw : null;
}

const TOAST_ICON: Record<Tone, "check" | "alert" | "info"> = {
  success: "check",
  danger: "alert",
  info: "info",
};

export default function App() {
  const [session, setSession] = useState<Session | null>(() => restoreSession());
  const [service, setService] = useState<ServiceId | null>(() =>
    restoreService(Boolean(restoreSession())),
  );
  const [requests, setRequests] = useState<ApprovalRequest[]>(INITIAL_REQUESTS);
  const [scopeRegion, setScopeRegion] = useState<RegionId | "all">("all");
  const [scopeSite, setScopeSite] = useState<SiteId | "all">("all");
  const [showSession, setShowSession] = useState(false);
  const [toast, setToast] = useState<{ id: number; message: string; tone: Tone } | null>(null);

  const notify = useCallback((message: string, tone: Tone = "info") => {
    setToast({ id: Date.now(), message, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [service]);

  const navigate = (next: ServiceId | null) => {
    setService(next);
    if (next) sessionStorage.setItem(SERVICE_KEY, next);
    else sessionStorage.removeItem(SERVICE_KEY);
  };

  const changeRegion = (next: RegionId | "all") => {
    setScopeRegion(next);
    setScopeSite("all");
  };

  const handleAuthenticated = (next: Session) => {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
    setSession(next);
    setScopeRegion("all");
    setScopeSite("all");
    navigate(null);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(SERVICE_KEY);
    setSession(null);
    setService(null);
    setRequests(INITIAL_REQUESTS);
    setScopeRegion("all");
    setScopeSite("all");
    setShowSession(false);
    setToast(null);
  };

  if (!session) {
    return <Login onAuthenticated={handleAuthenticated} />;
  }

  const handleDecide = (id: string, status: "approved" | "rejected") => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  return (
    <>
      <Shell
        session={session}
        service={service}
        onNavigate={navigate}
        onLogout={handleLogout}
        onShowSession={() => setShowSession(true)}
      >
        {service === "hris" ? (
          <Hris
            session={session}
            requests={requests}
            regionFilter={scopeRegion}
            siteFilter={scopeSite}
            onRegionFilter={changeRegion}
            onSiteFilter={setScopeSite}
            onDecide={handleDecide}
            notify={notify}
          />
        ) : service === "analytic" ? (
          <Analytic
            session={session}
            regionFilter={scopeRegion}
            siteFilter={scopeSite}
            onRegionFilter={changeRegion}
            onSiteFilter={setScopeSite}
            onDrillSite={(site) => {
              setScopeRegion(SITES[site].region);
              setScopeSite(site);
              navigate("hris");
              notify(`HRIS dibuka dengan filter unit ${site}.`, "info");
            }}
            notify={notify}
          />
        ) : (
          <Launcher
            session={session}
            requests={requests}
            onOpen={(next) => {
              setScopeRegion("all");
              setScopeSite("all");
              navigate(next);
            }}
            onShowSession={() => setShowSession(true)}
          />
        )}
      </Shell>

      {showSession && (
        <SessionModal
          session={session}
          onClose={() => setShowSession(false)}
          onLogout={handleLogout}
        />
      )}

      {toast && (
        <div className={`toast toast--${toast.tone}`} role="status" aria-live="polite" key={toast.id}>
          <span className="toast-icon">
            <Icon name={TOAST_ICON[toast.tone]} size={15} />
          </span>
          {toast.message}
        </div>
      )}
    </>
  );
}
