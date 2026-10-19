import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { addDays, todayISO, useEntry } from "@/lib/journal";
import { dateSearch } from "@/lib/search";
import { MOODS } from "@/lib/sections";
import { DateBar } from "@/components/journal/DateBar";
import { SaveBadge } from "@/components/journal/SaveBadge";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/mood")({
  validateSearch: dateSearch,
  head: () => ({ meta: [{ title: "Mood Reflection — Dear Brain" }, { name: "description", content: "Track your mood and see your week." }] }),
  component: Mood,
});

type MoodEntry = { mood: number | null; note: string };

const TIPS = [
  ["Name Your Feeling", "“I feel ___”"],
  ["Pause & Breathe", "3–5 deep breaths"],
  ["Write it Out", "2–3 min brain dump"],
  ["Move Your Body", "stretch, walk, or quick exercise"],
  ["Positive Self-Talk", "“I am capable. I can handle this.”"],
  ["Shift Focus", "listen to music, doodle, or read"],
  ["Ground Yourself", "notice 5 things you see, 4 you touch…"],
  ["Reflect & Learn", "what triggered it, what helped"],
];

function Mood() {
  const { date = todayISO() } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data, update, status } = useEntry<MoodEntry>("mood", date, { mood: null, note: "" }, (d) =>
    [MOODS.find((m) => m.value === d.mood)?.label ?? "", d.note].join(" "),
  );
  const [week, setWeek] = useState<Record<string, number>>({});
  const days = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));

  useEffect(() => {
    supabase
      .from("entries")
      .select("entry_date,data")
      .eq("section", "mood")
      .gte("entry_date", days[0])
      .lte("entry_date", days[6])
      .then(({ data: rows }) => {
        const m: Record<string, number> = {};
        rows?.forEach((r) => {
          const v = (r.data as MoodEntry)?.mood;
          if (v) m[r.entry_date] = v;
        });
        setWeek(m);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const chart = { ...week, ...(data.mood ? { [date]: data.mood } : {}) };

  return (
    <div className="space-y-4">
      <section className="rounded-[2rem] bg-lilac p-5">
        <h1 className="text-center font-script text-5xl text-ink">Mood Reflection</h1>
        <DateBar date={date} onChange={(d) => navigate({ search: { date: d } })} className="mt-4" />
        <p className="mt-5 text-center font-caps text-lg">How are you feeling?</p>
        <div className="mt-3 flex justify-between gap-1">
          {MOODS.map((m) => (
            <button
              key={m.value}
              onClick={() => update((p) => ({ ...p, mood: m.value }))}
              className={cn(
                "flex flex-1 flex-col items-center rounded-2xl py-2 transition",
                data.mood === m.value ? "scale-110 bg-card shadow-md" : "opacity-70",
              )}
            >
              <span className="text-4xl">{m.emoji}</span>
              <span className="text-[11px] font-bold">{m.label}</span>
            </button>
          ))}
        </div>
        <textarea
          value={data.note}
          onChange={(e) => update((p) => ({ ...p, note: e.target.value }))}
          placeholder="A short note about today…"
          className="mt-4 min-h-[100px] w-full resize-none rounded-2xl bg-card p-3 outline-none"
        />
        <div className="mt-2 flex justify-end">
          <SaveBadge status={status} />
        </div>
      </section>

      <section className="card-soft p-5">
        <h2 className="font-caps text-xl">This week</h2>
        <div className="mt-4 flex h-40 items-end justify-between gap-2">
          {days.map((d) => {
            const v = chart[d];
            return (
              <div key={d} className="flex flex-1 flex-col items-center gap-1">
                <span className="text-lg">{v ? MOODS[v - 1]?.emoji : "·"}</span>
                <div className="flex h-24 w-full items-end rounded-full bg-muted">
                  <div className="w-full rounded-full bg-primary/80 transition-all" style={{ height: `${((v ?? 0) / 5) * 100}%` }} />
                </div>
                <span className="text-[11px] font-bold text-muted-foreground">
                  {new Date(d + "T00:00:00").toLocaleDateString(undefined, { weekday: "narrow" })}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-[2rem] bg-caramel p-5 text-ink">
        <h2 className="text-center font-script text-3xl">Tips on regulating mood</h2>
        <ul className="mt-3 space-y-2 text-center font-script text-[15px]">
          {TIPS.map(([a, b]) => (
            <li key={a}>
              {a} – <span className="opacity-80">{b}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
