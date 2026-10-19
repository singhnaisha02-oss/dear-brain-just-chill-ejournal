import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { BookOpen, LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth", search: { mode: "login" } });
    return { user: data.user };
  },
  component: AppLayout,
});

const NAV = [
  { to: "/yapping", emoji: "💬", label: "Yap" },
  { to: "/goals", emoji: "🎯", label: "Goals" },
  { to: "/planner", emoji: "⏰", label: "Time" },
  { to: "/mood", emoji: "🌤️", label: "Mood" },
  { to: "/swot", emoji: "🧭", label: "SWOT" },
  { to: "/affirmations", emoji: "✨", label: "Affirm" },
  { to: "/checklist", emoji: "✅", label: "Habits" },
] as const;

function AppLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-background/85 px-4 py-3 backdrop-blur">
        <Link to="/" className="font-script text-2xl text-primary">
          Dear Brain
        </Link>
        <div className="flex items-center gap-1">
          <Link
            to="/past"
            className="flex items-center gap-1 rounded-full bg-card px-3 py-2 text-xs font-extrabold text-primary shadow-sm"
            activeProps={{ className: "ring-2 ring-primary" }}
          >
            <BookOpen className="h-4 w-4" /> Past entries
          </Link>
          <button onClick={signOut} aria-label="Sign out" className="rounded-full p-2 text-muted-foreground hover:bg-muted">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>
      <main className="flex-1 px-4 pb-28 pt-1">
        <Outlet />
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="no-scrollbar mx-auto flex max-w-lg justify-between overflow-x-auto px-1">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              search={{}}
              className="flex min-w-[52px] flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-2 text-[11px] font-bold text-muted-foreground"
              activeProps={{ className: "bg-secondary text-primary" }}
            >
              <span className="text-xl leading-none">{n.emoji}</span>
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
