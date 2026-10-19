import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    mode: s["mode"] === "signup" ? ("signup" as const) : ("login" as const),
  }),
  head: () => ({
    meta: [
      { title: "Sign in — Dear Brain e-Journal" },
      { name: "description", content: "Sign in or create your private journal account." },
      { property: "og:title", content: "Sign in — Dear Brain e-Journal" },
      { property: "og:description", content: "Sign in or create your private journal account." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const isSignup = mode === "signup";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    if (isSignup) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin },
      });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      if (data.session) navigate({ to: "/yapping", search: {} });
      else setSent(true);
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) { toast.error(error.message); return; }
      navigate({ to: "/yapping", search: {} });
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-lilac px-5">
      <div className="card-soft w-full max-w-sm p-7">
        <h1 className="text-center font-script text-4xl text-primary">{isSignup ? "Start journaling" : "Welcome back"}</h1>
        <p className="mt-1 text-center font-caps text-sm text-muted-foreground">Dear brain, just chill</p>
        {sent ? (
          <p className="mt-6 rounded-2xl bg-muted p-4 text-center text-sm font-semibold">
            Check your email to confirm your account, then come back and sign in. 💌
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-2xl border bg-muted/50 px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-2xl border bg-muted/50 px-4 py-3 outline-none focus:ring-2 focus:ring-ring"
            />
            <button disabled={busy} className="mt-2 rounded-full bg-primary py-3 font-extrabold text-primary-foreground disabled:opacity-60">
              {busy ? "Please wait…" : isSignup ? "Create account" : "Sign in"}
            </button>
          </form>
        )}
        <button
          className="mt-5 w-full text-center text-sm font-bold text-primary"
          onClick={() => {
            setSent(false);
            navigate({ to: "/auth", search: { mode: isSignup ? "login" : "signup" } });
          }}
        >
          {isSignup ? "Already have an account? Sign in" : "New here? Create an account"}
        </button>
      </div>
    </main>
  );
}
