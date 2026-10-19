import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import cover from "@/assets/dear-brain-cover.jpg.asset.json";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dear Brain, Just Chill — your calm e-journal" },
      { name: "description", content: "Brain dumps, goals, planner, moods, SWOT, affirmations and habits — saved safely every day." },
      { property: "og:title", content: "Dear Brain, Just Chill — your calm e-journal" },
      { property: "og:description", content: "A calm lilac journal for your daily thoughts, goals and habits." },
    ],
  }),
  component: Index,
});

function Index() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center bg-cream px-5 pb-10 pt-8">
      <div className="w-full max-w-md overflow-hidden rounded-[2rem] shadow-xl">
        <img src={cover.url} alt="Three cartoon brains: Dear Brain, Just Chill" className="w-full" />
      </div>
      <p className="mt-6 max-w-sm text-center text-base font-semibold text-ink/80">
        Your little space to yap, plan, reflect and grow — saved safely, every single day.
      </p>
      <div className="mt-6 flex w-full max-w-sm flex-col gap-3">
        {signedIn ? (
          <Link to="/yapping" search={{}} className="rounded-full bg-primary py-3 text-center font-extrabold text-primary-foreground shadow-lg">
            Open my journal
          </Link>
        ) : (
          <>
            <Link to="/auth" search={{ mode: "signup" }} className="rounded-full bg-primary py-3 text-center font-extrabold text-primary-foreground shadow-lg">
              Start my journal
            </Link>
            <Link to="/auth" search={{ mode: "login" }} className="rounded-full bg-card py-3 text-center font-extrabold text-primary shadow">
              I already have an account
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
