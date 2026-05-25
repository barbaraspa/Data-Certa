import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Package, BellRing, Leaf, Menu } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { useInventory, statusOf } from "@/lib/inventory-store";

type NavItem = { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean };
const nav: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/estoque", label: "Estoque", icon: Package },
  { to: "/alertas", label: "Alertas", icon: BellRing },
];

export function AppLayout() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const items = useInventory();
  const [open, setOpen] = useState(false);
  const urgent = items.filter((i) => statusOf(i) === "red" || statusOf(i) === "expired").length;

  const isActive = (to: string, exact?: boolean) => (exact ? path === to : path.startsWith(to));

  return (
    <div className="min-h-screen flex w-full bg-background text-foreground">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-card">
        <div className="px-6 py-6 flex items-center gap-2 border-b border-border">
          <div className="h-9 w-9 rounded-xl bg-primary text-primary-foreground grid place-items-center">
            <Leaf className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-bold tracking-tight">DATA CERTA</div>
            <div className="text-xs text-muted-foreground">Gestão de doações</div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((n) => {
            const active = isActive(n.to, n.exact);
            return (
              <Link
                key={n.to}
                to={n.to as "/"}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <n.icon className="h-4 w-4" />
                <span className="flex-1">{n.label}</span>
                {n.to === "/alertas" && urgent > 0 && (
                  <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1.5 text-[11px] font-semibold text-danger-foreground">
                    {urgent}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 m-3 rounded-xl bg-accent/60 text-xs text-accent-foreground">
          Cada item distribuído a tempo é menos desperdício e mais impacto social.
        </div>
      </aside>

      {/* Mobile */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary text-primary-foreground grid place-items-center">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="font-bold">DATA CERTA</span>
          </div>
          <button
            onClick={() => setOpen((o) => !o)}
            className="p-2 rounded-md hover:bg-muted"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>
        {open && (
          <nav className="md:hidden border-b border-border bg-card p-2 space-y-1">
            {nav.map((n) => {
              const active = isActive(n.to, n.exact);
              return (
                <Link
                  key={n.to}
                  to={n.to as "/"}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                    active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted",
                  )}
                >
                  <n.icon className="h-4 w-4" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}