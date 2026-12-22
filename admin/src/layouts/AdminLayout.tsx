import { useEffect, useState, type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Briefcase,
  Package,
  Layers,
  MessageSquareQuote,
  FileEdit,
  Clapperboard,
  Image as ImageIcon,
  Settings,
  Bell,
  LogOut,
  Menu,
  X,
  CheckCheck,
} from "lucide-react";
import type { NotificationItem } from "../../../shared/types/index.ts";
import type { Permission } from "../../../shared/permissions.ts";
import { UpshiftLogo } from "../assets/UpshiftLogo.tsx";
import { useAuth } from "../hooks/useAuth.tsx";
import { api } from "../services/api.ts";
import { formatRelativeTime, getInitials, publicSiteHref } from "../utils/format.ts";

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: Permission;
  end?: boolean;
}

const NAV_GROUPS: Array<{ title: string; items: NavItem[] }> = [
  {
    title: "Workspace",
    items: [
      { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
      { to: "/leads", label: "Leads CRM", icon: Users, permission: "leads.read" },
      { to: "/projects", label: "Projects", icon: FolderKanban, permission: "projects.read" },
    ],
  },
  {
    title: "Content & Brand",
    items: [
      { to: "/services", label: "Services", icon: Briefcase, permission: "services.read" },
      { to: "/products", label: "Products", icon: Package, permission: "products.read" },
      { to: "/portfolio", label: "Portfolio", icon: Layers, permission: "portfolio.read" },
      { to: "/testimonials", label: "Testimonials", icon: MessageSquareQuote, permission: "testimonials.read" },
      { to: "/cms", label: "Website CMS", icon: FileEdit, permission: "cms.read" },
      { to: "/media", label: "Media Library", icon: ImageIcon, permission: "media.read" },
    ],
  },
  {
    title: "Creative Studio",
    items: [{ to: "/video-studio", label: "AI Video Studio", icon: Clapperboard, permission: "video.read" }],
  },
  {
    title: "System",
    items: [{ to: "/settings", label: "Settings", icon: Settings }],
  },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, can, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    void api
      .get<NotificationItem[]>("/settings/notifications")
      .then((res) => setNotifications(res.data))
      .catch(() => {});
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    await api.post("/settings/notifications/read-all").catch(() => {});
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`} aria-label="Admin navigation">
        <div className="sidebar-brand">
          <NavLink to="/" onClick={() => setSidebarOpen(false)}>
            <UpshiftLogo />
          </NavLink>
          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-menu-btn"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => {
            const visible = group.items.filter((i) => !i.permission || can(i.permission));
            if (visible.length === 0) return null;
            return (
              <div key={group.title}>
                <div className="nav-group-label">{group.title}</div>
                <div className="nav-list">
                  {visible.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                      >
                        <Icon size={17} strokeWidth={1.85} />
                        <span>{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        {user && (
          <div className="sidebar-footer">
            <div className="row-between" style={{ padding: "6px 8px" }}>
              <div className="row" style={{ minWidth: 0 }}>
                <div className="avatar">{getInitials(user.fullName)}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="truncate" style={{ fontSize: 13, fontWeight: 600 }}>
                    {user.fullName}
                  </div>
                  <div className="subtle truncate">{user.roleName}</div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>
        )}
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-secondary btn-icon mobile-menu-btn"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} />
            </button>
            <span className="muted" style={{ fontWeight: 500 }}>
              Move Business Forward.
            </span>
          </div>

          <div className="topbar-right" style={{ position: "relative" }}>
            <a
              href={publicSiteHref("/")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost btn-sm"
            >
              View Public Site
            </a>

            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Notifications"
              style={{ position: "relative" }}
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: -4,
                    right: -4,
                    minWidth: 16,
                    height: 16,
                    borderRadius: 99,
                    background: "var(--primary)",
                    color: "#fff",
                    fontSize: 10,
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "0 4px",
                  }}
                >
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                className="card"
                style={{
                  position: "absolute",
                  top: 44,
                  right: 0,
                  width: 320,
                  zIndex: 50,
                  boxShadow: "var(--shadow-md)",
                  overflow: "hidden",
                }}
              >
                <div className="card-header" style={{ padding: "12px 14px" }}>
                  <span style={{ fontWeight: 600, fontSize: 13 }}>Notifications</span>
                  {unreadCount > 0 && (
                    <button type="button" className="btn btn-ghost btn-sm" onClick={markAllRead}>
                      <CheckCheck size={14} /> Mark all
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: 300, overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <div className="muted" style={{ padding: 20, textAlign: "center" }}>
                      You&apos;re all caught up.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        style={{
                          padding: "10px 14px",
                          borderBottom: "1px solid var(--border)",
                          background: n.isRead ? "transparent" : "var(--primary-soft)",
                          cursor: n.link ? "pointer" : "default",
                        }}
                        onClick={() => {
                          if (n.link) {
                            setNotifOpen(false);
                            navigate(n.link);
                          }
                        }}
                      >
                        <div style={{ fontSize: 12.5, fontWeight: 600 }}>{n.title}</div>
                        {n.body && <div className="muted" style={{ fontSize: 12 }}>{n.body}</div>}
                        <div className="subtle" style={{ marginTop: 3 }}>{formatRelativeTime(n.createdAt)}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}
