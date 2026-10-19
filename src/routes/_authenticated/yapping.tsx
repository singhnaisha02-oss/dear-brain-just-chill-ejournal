import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEntry, todayISO } from "@/lib/journal";
import { dateSearch } from "@/lib/search";
import { DateBar } from "@/components/journal/DateBar";
import { SaveBadge } from "@/components/journal/SaveBadge";

export const Route = createFileRoute("/_authenticated/yapping")({
  validateSearch: dateSearch,
  head: () => ({ meta: [{ title: "Yapping Section — Dear Brain" }, { name: "description", content: "Your daily free-write brain dump." }] }),
  component: Yapping,
});

function Yapping() {
  const { date = todayISO() } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const { data, update, status, loading } = useEntry("yapping", date, { text: "" }, (d) => d.text);

  return (
    <section className="relative overflow-hidden rounded-[2rem] bg-mint/50 p-3">
      <span className="pointer-events-none absolute -left-2 top-2 text-5xl">😊</span>
      <span className="pointer-events-none absolute right-1 top-1 text-4xl">💥</span>
      <span className="pointer-events-none absolute -bottom-1 -left-1 text-5xl">🌸</span>
      <span className="pointer-events-none absolute bottom-2 right-2 text-3xl">⭐</span>
      <div className="relative rounded-[1.6rem] bg-peach px-5 pb-16 pt-6">
        <h1 className="text-center text-4xl font-semibold tracking-tight text-ink">Yapping Section</h1>
        <p className="mt-2 text-center font-extrabold text-ink underline underline-offset-4">What's bothering you right now?</p>
        <DateBar date={date} onChange={(d) => navigate({ search: { date: d } })} className="mt-4" />
        <textarea
          value={data.text}
          disabled={loading}
          onChange={(e) => update(() => ({ text: e.target.value }))}
          placeholder="Let it all out… nobody's reading but you 💭"
          className="lined mt-4 min-h-[55vh] w-full resize-none bg-transparent text-[17px] text-ink outline-none placeholder:text-ink/40"
        />
        <div className="absolute bottom-4 right-4 flex items-center gap-2">
          <span className="text-xs font-bold text-ink/50">{data.text.trim() ? data.text.trim().split(/\s+/).length : 0} words</span>
          <SaveBadge status={status} />
        </div>
      </div>
    </section>
  );
}
