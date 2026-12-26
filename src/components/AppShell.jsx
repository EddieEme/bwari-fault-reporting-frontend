import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  PlusCircle,
  LayoutGrid,
  BarChart3,
  School,
  Users,
  LogOut,
  HardHat,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../api/mockData";

const NAV_BY_ROLE = {
  [ROLES.SCHOOL_ADMIN]: [
    { to: "/school/dashboard", label: "Dashboard", icon: LayoutGrid },
    { to: "/school/report", label: "Report a fault", icon: PlusCircle },
    { to: "/school/tickets", label: "My tickets", icon: ClipboardList },
  ],
  [ROLES.LEA_OFFICER]: [
    { to: "/lea/dashboard", label: "District dashboard", icon: LayoutGrid },
    { to: "/lea/triage", label: "Triage console", icon: ClipboardList },
    { to: "/lea/analytics", label: "Analytics", icon: BarChart3 },
  ],
  [ROLES.SYSTEM_ADMIN]: [
    { to: "/admin/schools", label: "School profiles", icon: School },
    { to: "/admin/users", label: "Users & roles", icon: Users },
  ],
};

export default function AppShell({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [openForPath, setOpenForPath] = useState(null);
  const mobileOpen = openForPath === pathname;
  const navItems = NAV_BY_ROLE[user?.role] || [];

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenForPath(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    setOpenForPath(null);
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen flex-col bg-paper md:flex-row">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-paper-dim px-4 py-3 md:hidden">
        <div className="flex items-center gap-2.5">
          <HardHat size={20} className="text-clay" strokeWidth={1.75} />
          <div className="leading-tight">
            <p className="font-display text-[15px] font-semibold text-ink">Bwari LEA</p>
            <p className="text-[10px] uppercase tracking-wide text-slate">Fault Reporting</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpenForPath(pathname)}
          aria-label="Open navigation menu"
          aria-expanded={mobileOpen}
          className="focus-ring rounded p-2 text-ink hover:bg-ink/5"
        >
          <Menu size={20} strokeWidth={1.75} />
        </button>
      </header>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          onClick={() => setOpenForPath(null)}
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-[1px] md:hidden"
        />
      )}

      {/* Side navigation (drawer on mobile, fixed-width sidebar on md+) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-shrink-0 flex-col justify-between border-r border-ink/10 bg-paper-dim px-5 py-6 transition-transform duration-200 ease-out md:static md:z-auto md:w-64 md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div>
          <div className="mb-8 flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <HardHat size={22} className="text-clay" strokeWidth={1.75} />
              <div className="leading-tight">
                <p className="font-display text-[15px] font-semibold text-ink">Bwari LEA</p>
                <p className="text-[11px] uppercase tracking-wide text-slate">Fault Reporting</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenForPath(null)}
              aria-label="Close navigation menu"
              className="focus-ring rounded p-1.5 text-slate hover:bg-ink/5 hover:text-ink md:hidden"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpenForPath(null)}
                className={({ isActive }) =>
                  `focus-ring flex items-center gap-2.5 rounded px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-ink text-paper"
                      : "text-ink-soft hover:bg-ink/5"
                  }`
                }
              >
                <Icon size={17} strokeWidth={1.75} />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-ink/10 pt-4">
          <div className="mb-3 px-1">
            <p className="text-sm font-medium text-ink">{user?.name}</p>
            <p className="text-xs text-slate">{user?.title}</p>
            {user?.school && (
              <p className="mt-0.5 text-xs text-slate">{user.school.name}</p>
            )}
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="focus-ring flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm text-slate hover:bg-ink/5 hover:text-ink"
          >
            <LogOut size={16} strokeWidth={1.75} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 md:px-10 md:py-8 lg:px-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
