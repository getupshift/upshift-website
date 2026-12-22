import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { ProfileSummary, SystemStatus } from "../../../shared/types/index.ts";
import type { Permission } from "../../../shared/permissions.ts";
import { api, ApiClientError } from "../services/api.ts";

interface AuthContextValue {
  loading: boolean;
  user: ProfileSummary | null;
  permissions: readonly Permission[];
  status: SystemStatus | null;
  backendError: string | null;
  can: (permission: Permission) => boolean;
  canAny: (...permissions: Permission[]) => boolean;
  refresh: () => Promise<void>;
  setSession: (user: ProfileSummary, permissions: readonly Permission[]) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ProfileSummary | null>(null);
  const [permissions, setPermissions] = useState<readonly Permission[]>([]);
  const [status, setStatus] = useState<SystemStatus | null>(null);
  const [backendError, setBackendError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setBackendError(null);
    try {
      const statusRes = await api.get<SystemStatus>("/status");
      setStatus(statusRes.data);
      if (!statusRes.data.configured || !statusRes.data.databaseConnected || statusRes.data.needsInitialSetup) {
        setUser(null);
        setPermissions([]);
        return;
      }
      try {
        const me = await api.get<{ user: ProfileSummary; permissions: readonly Permission[] }>("/me");
        setUser(me.data.user);
        setPermissions(me.data.permissions);
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 401 || err.status === 403)) {
          setUser(null);
          setPermissions([]);
        } else {
          setBackendError(err instanceof Error ? err.message : "Could not verify session.");
        }
      }
    } catch (err) {
      setStatus(null);
      setUser(null);
      setBackendError(
        err instanceof Error
          ? err.message
          : "Cannot connect to backend API at http://localhost:4000."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setSession = useCallback((nextUser: ProfileSummary, nextPerms: readonly Permission[]) => {
    setUser(nextUser);
    setPermissions(nextPerms);
    setStatus((prev) => (prev ? { ...prev, needsInitialSetup: false } : prev));
  }, []);

  const logout = useCallback(async () => {
    await api.post("/logout").catch(() => {});
    setUser(null);
    setPermissions([]);
  }, []);

  const can = useCallback((permission: Permission) => permissions.includes(permission), [permissions]);
  const canAny = useCallback(
    (...perms: Permission[]) => perms.some((p) => permissions.includes(p)),
    [permissions]
  );

  return (
    <AuthContext.Provider
      value={{ loading, user, permissions, status, backendError, can, canAny, refresh, setSession, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
