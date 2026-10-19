import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { prettyDate } from "@/lib/journal";
import { SECTIONS, type SectionKey } from "@/lib/sections";

export const Route = createFileRoute("/_authenticated/past")({
  head: () => ({ meta: [{ title: "Past Entries — Dear Brain" }, { name: "description", content: "Browse, search, edit and delete past journal entries." }] }),
  component: Past,
});

type Row = { id: string; section: string; entry_date: string; search_text: string };

function Past() {
  const [q, setQ] = useState("");
  const [date, setDate] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      let query = supabase
        .from("entries")
        .select("id,section,entry_date,search_text")
        .order("entry_date", { ascending: false })
        .order("section")
        .limit(200);
      if (q.trim()) query = query.ilike("search_text", `%${q.trim()}%`);
      if (date) query = query.eq("entry_date", date);
      const { data } = await query;
      setRows((data ?? []).filter((r) => r.search_text.trim() || r.section === "mood"));
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [q, date]);

  async function remove(id: string) {
    if (!confirm("Delete this entry? This can't be undone.")) return;
    const { error } = await supabase.from("entries").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    setRows((r) => r.filter((x) => x.id !== id));
    toast.success("Entry deleted");
  }

  const grouped = rows.reduce<Record<string, Row[]>>((acc, r) => {
    (acc[r.entry_date] ??= []).push(r);
    return acc;
  }, {});

  return (
    <section className="space-y-4">
      <h1 className="text-center font-script text-5xl text-primary">Past Entries</h1>
      <div className="card-soft flex items-center gap-2 px-4 py-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your journal…" className="flex-1 bg-transparent outline-none" />
      </div>
      <div className="flex items-center gap-2">
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="flex-1 rounded-full bg-card px-4 py-2 text-sm shadow-sm" aria-label="Filter by date" />
        {date && (
          <button onClick={() => setDate("")} className="rounded-full bg-secondary px-3 py-2 text-xs font-bold">
            Clear
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-center text-sm text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="card-soft p-6 text-center text-sm font-semibold text-muted-foreground">Nothing found yet. Start writing and it'll show up here 🌸</p>
      ) : (
        Object.entries(grouped).map(([d, list]) => (
          <div key={d}>
            <h2 className="mb-2 font-caps text-lg font-bold">{prettyDate(d)}</h2>
            <ul className="space-y-2">
              {list.map((r) => {
                const s = SECTIONS[r.section as SectionKey];
                if (!s) return null;
                return (
                  <li key={r.id} className="card-soft flex items-center gap-3 p-3">
                    <span className="text-2xl">{s.emoji}</span>
                    <Link to={s.path} search={{ date: r.entry_date }} className="min-w-0 flex-1">
                      <p className="font-extrabold">{s.label}</p>
                      <p className="truncate text-sm text-muted-foreground">{r.search_text.trim() || "Tap to view"}</p>
                    </Link>
                    <button aria-label="Delete entry" onClick={() => remove(r.id)} className="rounded-full p-2 hover:bg-muted">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
      <p className="text-center text-xs text-muted-foreground">Goals, affirmations and habits live on their own pages and are always saved.</p>
    </section>
  );
}
