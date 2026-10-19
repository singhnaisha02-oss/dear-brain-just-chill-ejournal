import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Flame, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { addDays, todayISO, useEntry } from "@/lib/journal";
import { dateSearch } from "@/lib/search";
import { computeStreak } from "@/lib/streak";
import { DateBar } from "@/components/journal/DateBar";
import { SaveBadge } from "@/components/journal/SaveBadge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/checklist")({
  validateSearch: dateSearch,
  head: () => ({ meta: [{ title: "Habit Checklist — Dear Brain" }, { name: "description", content: "Daily habits with a streak counter." }] }),
  component: Checklist,
});

type Day = { done: string[] };

function Checklist() {
  const { date = todayISO() } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [habits, setHabits] = useState<Tables<"habits">[]>([]);
  const [name, setName] = useState("");
  const [history, setHistory] = useState<Record<string, string[]>>({});
  const habitNames = (ids: string[]) => habits.filter((h) => ids.includes(h.id)).map((h) => h.name).join(" ");
  const { data, update, status } = useEntry<Day>("checklist", date, { done: [] }, (d) => habitNames(d.done));

  useEffect(() => {
    supabase.from("habits").select("*").order("created_at").then(({ data }) => setHabits(data ?? []));
    supabase
      .from("entries")
      .select("entry_date,data")
      .eq("section", "checklist")
      .gte("entry_date", addDays(todayISO(), -120))
      .then(({ data: rows }) => {
        const h: Record<string, string[]> = {};
        rows?.forEach((r) => (h[r.entry_date] = (r.data as Day)?.done ?? []));
        setHistory(h);
      });
  }, []);

  const merged = { ...history, [date]: data.done };
  const ids = habits.map((h) => h.id);
  const streak = useMemo(() => {
    if (!ids.length) return 0;
    const complete = new Set(
      Object.entries(merged)
        .filter(([, done]) => ids.every((id) => done.includes(id)))
        .map(([d]) => d),
    );
    return computeStreak(complete, todayISO());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(merged), ids.join()]);

  async function addHabit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    const { data: h, error } = await supabase.from("habits").insert({ name: name.trim() }).select().single();
    if (error) { toast.error(error.message); return; }
    setHabits((x) => [...x, h]);
    setName("");
  }

  async function removeHabit(id: string) {
    setHabits((x) => x.filter((h) => h.id !== id));
    await supabase.from("habits").delete().eq("id", id);
  }

  const toggle = (id: string) =>
    update((p) => ({ done: p.done.includes(id) ? p.done.filter((x) => x !== id) : [...p.done, id] }));

  const week = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));

  return (
    <section className="rounded-[2rem] border-2 border-dashed border-bloom bg-lilac-deep p-5 text-ink">
      <h1 className="text-center font-caps text-4xl font-bold italic underline underline-offset-4">Habit Tracker</h1>
      <DateBar date={date} onChange={(d) => navigate({ search: { date: d } })} className="mt-4" />

      <div className="mt-4 flex items-center justify-center gap-2 rounded-3xl bg-card py-3 shadow-sm">
        <Flame className="h-6 w-6 text-destructive" />
        <span className="text-2xl font-extrabold">{streak}</span>
        <span className="font-bold text-muted-foreground">day streak</span>
      </div>

      <h2 className="mt-5 font-caps text-xl font-bold">HABITS:</h2>
      <ul className="mt-2 space-y-2">
        {habits.length === 0 && <li className="text-sm font-semibold opacity-70">Add a habit below — your list resets every day ✨</li>}
        {habits.map((h) => {
          const on = data.done.includes(h.id);
          return (
            <li key={h.id} className={cn("flex items-center gap-3 rounded-2xl px-3 py-3 transition", on ? "bg-primary text-primary-foreground" : "bg-card")}>
              <button onClick={() => toggle(h.id)} className="flex flex-1 items-center gap-3 text-left font-bold">
                <span className={cn("grid h-6 w-6 place-items-center rounded-lg border-2", on ? "border-primary-foreground" : "border-primary")}>
                  {on ? "✓" : ""}
                </span>
                {h.name}
              </button>
              <button aria-label="Delete habit" onClick={() => removeHabit(h.id)}>
                <Trash2 className="h-4 w-4 opacity-50" />
              </button>
            </li>
          );
        })}
      </ul>
      <form onSubmit={addHabit} className="mt-3 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Drink 8 glasses of water"
          className="min-w-0 flex-1 rounded-full bg-card px-4 py-2 outline-none"
        />
        <button className="rounded-full bg-primary px-4 font-extrabold text-primary-foreground">Add</button>
      </form>

      {habits.length > 0 && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th />
                {week.map((d) => (
                  <th key={d} className="pb-1 font-caps font-bold">
                    {new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" })}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {habits.map((h) => (
                <tr key={h.id}>
                  <td className="max-w-[90px] truncate pr-2 text-left font-bold">{h.name}</td>
                  {week.map((d) => (
                    <td key={d} className="border border-primary/40 p-0">
                      <div className={cn("h-7", merged[d]?.includes(h.id) && "bg-primary/70")} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex justify-end">
        <SaveBadge status={status} />
      </div>
    </section>
  );
}
