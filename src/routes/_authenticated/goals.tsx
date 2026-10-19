import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { SaveBadge } from "@/components/journal/SaveBadge";
import { Slider } from "@/components/ui/slider";
import type { SaveStatus } from "@/lib/journal";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/goals")({
  head: () => ({ meta: [{ title: "Goal Setting — Dear Brain" }, { name: "description", content: "Short and long term SMART goals." }] }),
  component: Goals,
});

type Goal = Tables<"goals">;
const PRIORITY = { high: "bg-bloom", medium: "bg-sun", low: "bg-mint" } as const;

function Goals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [term, setTerm] = useState<"short" | "long">("short");
  const [title, setTitle] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<keyof typeof PRIORITY>("medium");
  const [status, setStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    supabase
      .from("goals")
      .select("*")
      .order("created_at")
      .then(({ data }) => setGoals(data ?? []));
  }, []);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setStatus("saving");
    const { data, error } = await supabase
      .from("goals")
      .insert({ title: title.trim(), term, deadline: deadline || null, priority })
      .select()
      .single();
    if (error) {
      setStatus("error");
      { toast.error(error.message); return; }
    }
    setGoals((g) => [...g, data]);
    setTitle("");
    setDeadline("");
    setStatus("saved");
  }

  async function patch(id: string, p: Partial<Goal>) {
    setGoals((g) => g.map((x) => (x.id === id ? { ...x, ...p } : x)));
    setStatus("saving");
    const { error } = await supabase.from("goals").update({ ...p, updated_at: new Date().toISOString() }).eq("id", id);
    setStatus(error ? "error" : "saved");
  }

  async function remove(id: string) {
    setGoals((g) => g.filter((x) => x.id !== id));
    const { error } = await supabase.from("goals").delete().eq("id", id);
    setStatus(error ? "error" : "saved");
  }

  const list = goals.filter((g) => g.term === term);

  return (
    <div className="space-y-4">
      <section className="rounded-[2rem] bg-lilac p-5 text-center">
        <h1 className="text-goal-gradient font-caps text-5xl font-bold">GOAL Setting</h1>
        <p className="mt-3 font-caps text-lg text-ink">Your goals should be:</p>
        <p className="font-caps text-ink/80">S-Specific · M-Measurable · A-Achievable · R-Relevant · T-Time bound</p>
      </section>

      <div className="grid grid-cols-2 gap-2 rounded-full bg-card p-1 shadow-sm">
        {(["short", "long"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTerm(t)}
            className={cn("rounded-full py-2 font-caps font-bold", term === t ? "bg-primary text-primary-foreground" : "text-muted-foreground")}
          >
            {t === "short" ? "Short term" : "Long term"}
          </button>
        ))}
      </div>

      <section className={cn("rounded-[2rem] p-5", term === "short" ? "bg-lilac-deep" : "bg-lilac")}>
        <h2 className="text-center font-caps text-3xl font-bold text-ink">{term === "short" ? "SHORT TERM GOALS" : "Long Term GOALS"}</h2>
        <form onSubmit={add} className="mt-4 space-y-2 rounded-3xl bg-card p-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="New goal…"
            className="w-full rounded-2xl bg-muted px-3 py-2 outline-none"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="min-w-0 flex-1 rounded-2xl bg-sun/60 px-3 py-2 text-sm"
              aria-label="Deadline"
            />
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as keyof typeof PRIORITY)}
              className="rounded-2xl bg-muted px-2 text-sm font-bold"
              aria-label="Priority"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <button className="w-full rounded-full bg-primary py-2 font-extrabold text-primary-foreground">Add goal</button>
        </form>

        <ul className="mt-4 space-y-3">
          {list.length === 0 && <li className="text-center text-sm font-semibold text-ink/60">No goals yet — add your first one 🎯</li>}
          {list.map((g) => (
            <li key={g.id} className={cn("rounded-3xl bg-card p-4", g.done && "opacity-70")}>
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={g.done}
                  onChange={(e) => patch(g.id, { done: e.target.checked, progress: e.target.checked ? 100 : g.progress })}
                  className="mt-1 h-5 w-5 accent-primary"
                  aria-label="Done"
                />
                <div className="min-w-0 flex-1">
                  <p className={cn("font-bold", g.done && "line-through")}>{g.title}</p>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-bold">
                    <span className={cn("rounded-full px-2 py-0.5 capitalize text-ink", PRIORITY[g.priority as keyof typeof PRIORITY])}>{g.priority}</span>
                    {g.deadline && <span className="rounded-full bg-muted px-2 py-0.5">📅 {g.deadline}</span>}
                  </div>
                </div>
                <button aria-label="Delete goal" onClick={() => remove(g.id)}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Slider
                  value={[g.progress]}
                  max={100}
                  step={5}
                  onValueChange={([v = 0]) => setGoals((all) => all.map((x) => (x.id === g.id ? { ...x, progress: v } : x)))}
                  onValueCommit={([v = 0]) => patch(g.id, { progress: v, done: v === 100 })}
                />
                <span className="w-10 text-right text-xs font-extrabold">{g.progress}%</span>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-end">
          <SaveBadge status={status} />
        </div>
      </section>
    </div>
  );
}
