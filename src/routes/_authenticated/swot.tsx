import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEntry, todayISO } from "@/lib/journal";
import { dateSearch } from "@/lib/search";
import { DateBar } from "@/components/journal/DateBar";
import { SaveBadge } from "@/components/journal/SaveBadge";

export const Route = createFileRoute("/_authenticated/swot")({
  validateSearch: dateSearch,
  head: () => ({ meta: [{ title: "SWOT Analysis — Dear Brain" }, { name: "description", content: "Your strengths, weaknesses, opportunities and threats." }] }),
  component: Swot,
});

const BOXES = [
  { key: "s", label: "Strength", icon: "💪" },
  { key: "w", label: "Weakness", icon: "🪫" },
  { key: "o", label: "Opportunity", icon: "💡" },
  { key: "t", label: "Threats", icon: "⚠️" },
] as const;

type Swot = { s: string; w: string; o: string; t: string };

function Swot() {
  const { date = todayISO() } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data, update, status } = useEntry<Swot>("swot", date, { s: "", w: "", o: "", t: "" }, (d) =>
    [d.s, d.w, d.o, d.t].join(" "),
  );

  return (
    <section className="rounded-[2rem] bg-royal p-5 text-royal-foreground">
      <h1 className="text-center font-script text-5xl">SWOT Analysis</h1>
      <DateBar date={date} onChange={(d) => navigate({ search: { date: d } })} className="mt-4 text-foreground" />
      <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-3xl border-2 border-royal-foreground/70">
        {BOXES.map((b, i) => (
          <label
            key={b.key}
            className={`flex min-h-[200px] flex-col p-3 ${i % 2 === 0 ? "border-r-2" : ""} ${i < 2 ? "border-b-2" : ""} border-royal-foreground/70`}
          >
            <span className="flex items-center justify-between font-script text-lg italic">
              {b.label.toUpperCase()} <span className="text-2xl not-italic">{b.icon}</span>
            </span>
            <textarea
              value={data[b.key]}
              onChange={(e) => update((p) => ({ ...p, [b.key]: e.target.value }))}
              placeholder="Tap to write…"
              className="mt-2 flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-royal-foreground/50"
            />
          </label>
        ))}
      </div>
      <div className="mt-3 flex justify-end">
        <SaveBadge status={status} className="text-foreground" />
      </div>
    </section>
  );
}
