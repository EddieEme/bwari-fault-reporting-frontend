import { NavLink, useNavigate } from "react-router-dom";
import {
  ClipboardList,
  PlusCircle,
  LayoutGrid,
  BarChart3,
  School,
  Users,
  LogOut,
  HardHat,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../api/mockData";

const NAV_BY_ROLE = {
  [ROLES.SCHOOL_ADMIN]: [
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
  const navItems = NAV_BY_ROLE[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="flex w-64 flex-shrink-0 flex-col justify-between border-r border-ink/10 bg-paper-dim px-5 py-6">
        <div>
          <div className="mb-8 flex items-center gap-2.5 px-1">
            <HardHat size={22} className="text-clay" strokeWidth={1.75} />
            <div className="leading-tight">
              <p className="font-display text-[15px] font-semibold text-ink">Bwari LEA</p>
              <p className="text-[11px] uppercase tracking-wide text-slate">Fault Reporting</p>
            </div>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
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
            onClick={handleLogout}
            className="focus-ring flex w-full items-center gap-2.5 rounded px-3 py-2 text-sm text-slate hover:bg-ink/5 hover:text-ink"
          >
            <LogOut size={16} strokeWidth={1.75} />
            Sign out
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto px-8 py-8 md:px-12">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
