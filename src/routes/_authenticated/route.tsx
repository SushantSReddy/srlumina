import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useDailyReminder } from "@/lib/reminder";
import { DesktopSidebar } from "@/components/tracker/BottomNav";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth" });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const fallback = useCallback((msg: string) => {
    toast("Daily study log", { description: msg, duration: 8000 });
  }, []);
  useDailyReminder(fallback);

  useEffect(() => {
    setSidebarCollapsed(window.localStorage.getItem("sr-lumina-sidebar-collapsed") === "true");
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem("sr-lumina-sidebar-collapsed", String(next));
      return next;
    });
  };

  return (
    <div className={`min-h-dvh transition-[padding] duration-200 ${sidebarCollapsed ? "md:pl-20" : "md:pl-64"}`}>
      <DesktopSidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
      <Outlet />
    </div>
  );
}
