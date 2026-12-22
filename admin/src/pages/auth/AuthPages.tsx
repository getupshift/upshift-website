import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertCircle, CheckCircle2, Database, Lock, RefreshCw, ShieldCheck } from "lucide-react";
import type { Permission } from "../../../../shared/permissions.ts";
import type { ProfileSummary } from "../../../../shared/types/index.ts";
import { UpshiftLogo } from "../../assets/UpshiftLogo.tsx";
import { Field } from "../../components/UI.tsx";
import { useAuth } from "../../hooks/useAuth.tsx";
import { api, ApiClientError } from "../../services/api.ts";

export function SetupRequiredScreen() {
  const { status, backendError, refresh } = useAuth();
  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 540 }}>
        <div className="stack">
          <UpshiftLogo />
          <div style={{ marginTop: 10 }}>
            <h1 className="page-title" style={{ fontSize: 20 }}>Database Connection Required</h1>
            <p className="page-subtitle">
              Your admin portal is running securely with zero hardcoded credentials or fake data.
            </p>
          </div>

          <div className="banner banner-warning" style={{ marginBottom: 4 }}>
            <Database size={17} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              {backendError
                ? backendError
                : !status?.configured
                  ? "Supabase credentials are not configured in backend/.env yet."
                  : "Supabase credentials are set, but the database tables could not be reached. Ensure SQL migrations 0001 & 0002 have been executed."}
            </div>
          </div>

          <div className="card" style={{ background: "var(--bg)", padding: 16 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 8 }}>Quick Setup Checklist (₹0 Budget)</div>
            <ol style={{ margin: 0, paddingLeft: 18, color: "var(--text-secondary)", fontSize: 12.5, lineHeight: 1.8 }}>
              <li>Create a free project at Supabase.</li>
              <li>Run <code className="mono">backend/supabase/migrations/0001_initial_schema.sql</code> and <code className="mono">0002_rls_and_storage.sql</code> in SQL Editor.</li>
              <li>Copy <code className="mono">backend/.env.example</code> → <code className="mono">backend/.env</code> and fill in <code className="mono">SUPABASE_URL</code>, <code className="mono">SUPABASE_ANON_KEY</code>, <code className="mono">SUPABASE_SERVICE_ROLE_KEY</code>, and <code className="mono">ADMIN_SETUP_TOKEN</code>.</li>
              <li>Start the backend server with <code className="mono">cd backend &amp;&amp; npm run dev</code>.</li>
            </ol>
          </div>

          <div className="row">
            <button type="button" className="btn btn-primary" onClick={() => void refresh()}>
              <RefreshCw size={15} /> Re-check Connection
            </button>
            <a href="/" className="btn btn-secondary">Back to Public Site</a>
          </div>
        </div>
      </div>
    </div>
  );
}

export function InitialSetupPage() {
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [setupToken, setSetupToken] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    setBusy(true);
    try {
      await api.post("/setup", { setupToken, fullName, email, password });
      await refresh();
      navigate("/");
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
        setFieldErrors(err.fieldErrors ?? {});
      } else {
        setError("Setup failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="stack">
          <UpshiftLogo />
          <div style={{ marginTop: 6 }}>
            <h1 className="page-title" style={{ fontSize: 20 }}>Initial Super Admin Setup</h1>
            <p className="page-subtitle">
              Create your first administrator account. This endpoint locks permanently once complete.
            </p>
          </div>

          {error && (
            <div className="banner banner-danger" style={{ marginBottom: 0 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack">
            <Field label="Runtime Setup Token" error={fieldErrors.setupToken} hint="Matches ADMIN_SETUP_TOKEN in backend/.env">
              <input className="input" type="password" value={setupToken} onChange={(e) => setSetupToken(e.target.value)} required />
            </Field>
            <Field label="Full Name" error={fieldErrors.fullName}>
              <input className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            </Field>
            <Field label="Work Email" error={fieldErrors.email}>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </Field>
            <Field label="Password" error={fieldErrors.password} hint="Min 10 chars, uppercase, lowercase, and a number.">
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </Field>
            <button type="submit" className="btn btn-primary" disabled={busy} style={{ height: 40 }}>
              <ShieldCheck size={16} /> {busy ? "Initializing..." : "Create Super Admin"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { setSession } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await api.post<{ user: ProfileSummary; permissions: readonly Permission[] }>(
        "/login",
        { email, password }
      );
      setSession(res.data.user, res.data.permissions);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="stack">
          <UpshiftLogo />
          <div style={{ marginTop: 6 }}>
            <h1 className="page-title" style={{ fontSize: 21 }}>Sign in to UPSHIFT Admin</h1>
            <p className="page-subtitle">Protected agency workspace. Authorized team members only.</p>
          </div>

          {error && (
            <div className="banner banner-danger" style={{ marginBottom: 0 }}>
              <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="stack">
            <Field label="Email address">
              <input
                className="input"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="Password">
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Field>
            <div className="row-between">
              <span className="subtle row" style={{ gap: 5 }}>
                <Lock size={12} /> HttpOnly session
              </span>
              <Link to="/forgot-password" style={{ fontSize: 12.5, color: "var(--primary)", fontWeight: 500 }}>
                Forgot password?
              </Link>
            </div>
            <button type="submit" className="btn btn-primary" disabled={busy} style={{ height: 40, marginTop: 4 }}>
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ message: string }>("/forgot-password", { email });
      setSent(res.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not request reset.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="stack">
          <UpshiftLogo />
          <div>
            <h1 className="page-title" style={{ fontSize: 20 }}>Reset Password</h1>
            <p className="page-subtitle">Enter your admin email to receive a recovery link.</p>
          </div>
          {sent ? (
            <div className="banner banner-success" style={{ marginBottom: 0 }}>
              <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{sent}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="stack">
              {error && <div className="banner banner-danger" style={{ marginBottom: 0 }}>{error}</div>}
              <Field label="Email address">
                <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </Field>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? "Sending..." : "Send Reset Link"}
              </button>
            </form>
          )}
          <Link to="/login" className="btn btn-ghost btn-sm" style={{ alignSelf: "flex-start" }}>
            ← Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const hashToken = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("access_token");
  const accessToken = params.get("access_token") || hashToken || "";
  const [newPassword, setNewPassword] = useState("");
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ message: string }>("/reset-password", { accessToken, newPassword });
      setDone(res.data.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reset password.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="stack">
          <UpshiftLogo />
          <div>
            <h1 className="page-title" style={{ fontSize: 20 }}>Set New Password</h1>
            <p className="page-subtitle">Choose a strong password for your admin account.</p>
          </div>
          {done ? (
            <div className="stack">
              <div className="banner banner-success" style={{ marginBottom: 0 }}>{done}</div>
              <Link to="/login" className="btn btn-primary">Go to Sign In</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="stack">
              {error && <div className="banner banner-danger" style={{ marginBottom: 0 }}>{error}</div>}
              {!accessToken && (
                <div className="banner banner-warning" style={{ marginBottom: 0 }}>
                  Recovery token not detected in URL. Open the link directly from your email.
                </div>
              )}
              <Field label="New Password" hint="Min 10 chars, uppercase, lowercase, and a number.">
                <input className="input" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
              </Field>
              <button type="submit" className="btn btn-primary" disabled={busy || !accessToken}>
                {busy ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
