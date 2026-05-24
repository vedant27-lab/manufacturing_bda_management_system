import { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  BriefcaseBusiness,
  Factory,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserCircle2,
  Workflow,
  X,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "@/components/ThemeToggle";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { ROLE_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/leads", label: "Lead Management", icon: BriefcaseBusiness },
  { to: "/pipeline", label: "Pipeline", icon: Workflow },
  { to: "/performance", label: "Performance", icon: BarChart3 },
  { to: "/activities", label: "Activities", icon: Activity },
  { to: "/profile", label: "Profile", icon: UserCircle2 },
  { to: "/settings", label: "Settings", icon: Settings },
];

const pageDescriptions = {
  "/dashboard": "Operational overview, revenue health, and team momentum.",
  "/leads": "Structured lead capture, assignment, and lifecycle management.",
  "/pipeline": "Drag leads across the funnel and keep the team moving.",
  "/performance": "Track BDA output, conversion quality, and revenue delivery.",
  "/activities": "Audit the timeline of assignments, status changes, and closures.",
  "/profile": "Personal information and your individual operating snapshot.",
  "/settings": "Workspace preferences and admin user management controls.",
};

export default function MainLayout() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const activeItem = useMemo(
    () =>
      navItems.find((item) => location.pathname.startsWith(item.to)) || navItems[0],
    [location.pathname]
  );

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const Sidebar = (
    <aside className="flex h-full flex-col gap-6">
      <div className="glass-card overflow-hidden p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary">
            <Factory className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Manufacturing BDA
            </p>
            <h1 className="text-lg font-extrabold">Management System</h1>
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-white/20 bg-white/45 p-4 dark:border-white/10 dark:bg-slate-950/35">
          <p className="text-sm font-semibold">Revenue Operations</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Enterprise pipeline visibility for industrial sales teams.
          </p>
        </div>
      </div>

      <nav className="glass-card subtle-grid flex-1 p-3">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-muted-foreground transition",
                    isActive &&
                      "bg-white/80 text-foreground shadow-sm dark:bg-slate-900/65"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className="glass-card p-4">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name} src={user?.avatar} />
          <div className="min-w-0">
            <p className="truncate font-semibold">{user?.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <Badge variant="info">{ROLE_LABELS[user?.role] || user?.role}</Badge>
          <Button variant="ghost" size="sm" type="button" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen px-4 py-4 lg:px-6">
      <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-4 lg:grid-cols-[310px_minmax(0,1fr)]">
        <div className="hidden lg:block">{Sidebar}</div>

        <div className="space-y-4">
          <header className="glass-card px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  type="button"
                  className="lg:hidden"
                  onClick={() => setMobileNavOpen(true)}
                >
                  <Menu className="h-4 w-4" />
                </Button>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
                    Operations Center
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold">
                    {activeItem?.label || "Dashboard"}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {pageDescriptions[activeItem?.to] || pageDescriptions["/dashboard"]}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ThemeToggle />
                <div className="hidden rounded-2xl border border-white/20 bg-white/50 px-4 py-2 text-right dark:border-white/10 dark:bg-slate-950/35 sm:block">
                  <p className="text-sm font-semibold">{user?.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {ROLE_LABELS[user?.role] || user?.role}
                  </p>
                </div>
                <Avatar name={user?.name} src={user?.avatar} />
              </div>
            </div>
          </header>

          <main className="pb-4">
            <Outlet />
          </main>
        </div>
      </div>

      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-[88%] max-w-sm p-4">
            <div className="glass-card h-full p-3">
              <div className="mb-3 flex justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {Sidebar}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

