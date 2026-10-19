import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import { useEntry, todayISO } from "@/lib/journal";
import { dateSearch } from "@/lib/search";
import { DateBar } from "@/components/journal/DateBar";
import { SaveBadge } from "@/components/journal/SaveBadge";

export const Route = createFileRoute("/_authenticated/planner")({
  validateSearch: dateSearch,
  head: () => ({ meta: [{ title: "Time Management — Dear Brain" }, { name: "description", content: "Your daily planner with time slots." }] }),
  component: Planner,
});

type Slot = { time: string; task: string; done: boolean };
type Plan = { priorities: string[]; slots: Slot[]; reflection: string; notes: string };

const defaultSlots = (): Slot[] =>
  ["08:00", "09:00", "10:00", "11:00", "12:00", "14:00", "16:00", "18:00", "20:00"].map((time) => ({ time, task: "", done: false }));

function Planner() {
  const { date = todayISO() } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data, update, status } = useEntry<Plan>(
    "planner",
    date,
    { priorities: ["", "", ""], slots: defaultSlots(), reflection: "", notes: "" },
    (d) => [...d.priorities, ...d.slots.map((s) => s.task), d.reflection, d.notes].join(" "),
  );

  const setSlot = (i: number, patch: Partial<Slot>) =>
    update((p) => ({ ...p, slots: p.slots.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));

  const doneCount = data.slots.filter((s) => s.task && s.done).length;
  const taskCount = data.slots.filter((s) => s.task).length;

  return (
    <section className="rounded-[2rem] bg-sand p-5 text-ink">
      <h1 className="text-center font-script text-5xl">Time Management</h1>
      <DateBar date={date} onChange={(d) => navigate({ search: { date: d } })} className="mt-4" />

      <h2 className="mt-5 font-script text-2xl">Top 3 Priorities:</h2>
      <div className="mt-2 space-y-2">
        {data.priorities.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="font-script text-xl">{i + 1})</span>
            <input
              value={p}
              onChange={(e) => update((d) => ({ ...d, priorities: d.priorities.map((x, j) => (j === i ? e.target.value : x)) }))}
              className="flex-1 border-b border-ink/40 bg-transparent py-1 outline-none"
              placeholder="Something that matters today"
            />
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-end justify-between">
        <h2 className="font-script text-2xl">Tasks & Time Slots</h2>
        <span className="text-xs font-bold">{doneCount}/{taskCount} done</span>
      </div>
      <div className="mt-2 overflow-hidden rounded-2xl border-2 border-ink">
        {data.slots.map((s, i) => (
          <div key={i} className="flex items-center gap-2 border-b border-ink/60 px-2 py-1.5 last:border-b-0">
            <input
              type="checkbox"
              checked={s.done}
              onChange={(e) => setSlot(i, { done: e.target.checked })}
              className="h-5 w-5 shrink-0 accent-primary"
              aria-label="Done"
            />
            <input
              value={s.task}
              onChange={(e) => setSlot(i, { task: e.target.value })}
              placeholder="Task"
              className={`min-w-0 flex-1 bg-transparent outline-none ${s.done ? "line-through opacity-60" : ""}`}
            />
            <input
              type="time"
              value={s.time}
              onChange={(e) => setSlot(i, { time: e.target.value })}
              className="w-[92px] shrink-0 rounded-lg bg-cream/60 px-1 text-sm"
            />
            <button aria-label="Remove slot" onClick={() => update((p) => ({ ...p, slots: p.slots.filter((_, j) => j !== i) }))}>
              <Trash2 className="h-4 w-4 opacity-50" />
            </button>
          </div>
        ))}
      </div>
      <button
        onClick={() => update((p) => ({ ...p, slots: [...p.slots, { time: "", task: "", done: false }] }))}
        className="mt-2 flex items-center gap-1 rounded-full bg-cream px-4 py-2 text-sm font-bold"
      >
        <Plus className="h-4 w-4" /> Add slot
      </button>

      <h2 className="mt-6 font-script text-2xl">How well did I use my time today?</h2>
      <textarea
        value={data.reflection}
        onChange={(e) => update((p) => ({ ...p, reflection: e.target.value }))}
        className="lined mt-1 min-h-[128px] w-full resize-none bg-transparent outline-none"
      />
      <h2 className="mt-4 font-script text-2xl">Other Notes:</h2>
      <textarea
        value={data.notes}
        onChange={(e) => update((p) => ({ ...p, notes: e.target.value }))}
        className="lined mt-1 min-h-[128px] w-full resize-none bg-transparent outline-none"
      />
      <div className="mt-2 flex justify-end">
        <SaveBadge status={status} />
      </div>
    </section>
  );
}
