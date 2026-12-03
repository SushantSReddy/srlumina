import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { BarChart3, BookOpen, Home, PanelLeftClose, PanelLeftOpen, RotateCcw, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

const destinations = [
  { to: "/home" as const, label: "Home", shortLabel: "Home", Icon: Home },
  { to: "/pyq" as const, label: "Practice", shortLabel: "Practice", Icon: BookOpen },
  { to: "/pyq/revision" as const, label: "Revision", shortLabel: "Revision", Icon: RotateCcw },
  { to: "/analytics" as const, label: "Insights", shortLabel: "Insights", Icon: BarChart3 },
  { to: "/settings" as const, label: "Profile & Settings", shortLabel: "Profile", Icon: UserRound },
];

export function BottomNav() {
  return (
    <nav aria-label="Primary navigation" className="fixed bottom-0 left-0 right-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),8px)] md:hidden">
      <div className="glass-strong mx-auto grid max-w-md grid-cols-5 rounded-2xl p-1.5">
        {destinations.map(({ to, shortLabel, Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            activeProps={{ className: "active" }}
            aria-label={shortLabel}
            className="group relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl text-muted-foreground transition-colors [&.active]:text-primary"
          >
            <span aria-hidden className="absolute inset-1 rounded-xl bg-primary/10 opacity-0 transition-opacity group-[.active]:opacity-100" />
            <Icon aria-hidden className="relative h-5 w-5 shrink-0" strokeWidth={1.9} />
            <span className="relative w-full truncate px-0.5 text-center text-[10px] font-medium">{shortLabel}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function DesktopSidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside
      aria-label="Primary navigation"
      className={`glass-strong fixed inset-y-3 left-3 z-40 hidden flex-col rounded-2xl transition-[width] duration-200 md:flex ${collapsed ? "w-16" : "w-60"}`}
    >
      <div className={`flex h-16 items-center gap-3 border-b border-border/60 px-3 ${collapsed ? "justify-center" : "justify-between"}`}>
        {!collapsed && <span className="min-w-0 truncate text-sm font-semibold">SR Lumina</span>}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onToggle}
          aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
          title={collapsed ? "Expand navigation" : "Collapse navigation"}
          className="shrink-0 rounded-xl"
        >
          {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
        </Button>
      </div>
      <nav className="flex-1 space-y-1 p-2 pt-4">
        {destinations.map(({ to, label, Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            activeProps={{ className: "active" }}
            title={collapsed ? label : undefined}
            aria-label={label}
            className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-foreground/5 [&.active]:bg-primary/10 [&.active]:text-primary ${collapsed ? "justify-center px-0" : ""}`}
          >
            <Icon aria-hidden className="h-5 w-5 shrink-0" strokeWidth={1.9} />
            {!collapsed && <span className="truncate">{label}</span>}
          </Link>
        ))}
      </nav>
    </aside>
  );
}