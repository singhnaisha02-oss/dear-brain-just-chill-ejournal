import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { SaveBadge } from "@/components/journal/SaveBadge";
import type { SaveStatus } from "@/lib/journal";

export const Route = createFileRoute("/_authenticated/affirmations")({
  head: () => ({ meta: [{ title: "Affirmations — Dear Brain" }, { name: "description", content: "Your daily affirmation and your own saved ones." }] }),
  component: Affirmations,
});

const DEFAULTS = [
  "I am growing. I am capable. I am enough.",
  "I am allowed to rest and still be worthy.",
  "My feelings are valid, and they will pass.",
  "I choose progress over perfection.",
  "I trust myself to handle whatever comes.",
  "I am proud of how far I've come.",
  "Small steps still move me forward.",
];

function Affirmations() {
  const [mine, setMine] = useState<Tables<"affirmations">[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");

  useEffect(() => {
    supabase
      .from("affirmations")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => setMine(data ?? []));
  }, []);

  const pool = [...DEFAULTS, ...mine.map((m) => m.text)];
  const dayIndex = Math.floor(Date.now() / 86400000);
  const today = pool[dayIndex % pool.length];

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setStatus("saving");
    const { data, error } = await supabase.from("affirmations").insert({ text: text.trim() }).select().single();
    if (error) {
      setStatus("error");
      { toast.error(error.message); return; }
    }
    setMine((m) => [data, ...m]);
    setText("");
    setStatus("saved");
  }

  async function remove(id: string) {
    setMine((m) => m.filter((x) => x.id !== id));
    const { error } = await supabase.from("affirmations").delete().eq("id", id);
    setStatus(error ? "error" : "saved");
  }

  return (
    <section className="bg-affirm rounded-[2rem] px-5 pb-8 pt-6">
      <h1 className="text-center font-script text-6xl text-ink">Affirmations</h1>
      <p className="mt-2 text-center font-caps text-xs font-bold uppercase tracking-widest text-card/80">Today's affirmation</p>
      <p className="mt-2 text-center font-serif text-2xl font-bold text-card">{today}</p>

      <form onSubmit={add} className="mt-6 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write your own…"
          className="min-w-0 flex-1 border-b-2 border-ink bg-transparent px-1 py-2 text-ink outline-none placeholder:text-ink/50"
        />
        <button className="rounded-full bg-ink px-4 font-extrabold text-card">Save</button>
      </form>

      <ul className="mt-4">
        {mine.map((m) => (
          <li key={m.id} className="flex items-center gap-2 border-b border-ink/70 py-3 text-ink">
            <span className="flex-1 font-semibold">{m.text}</span>
            <button aria-label="Delete affirmation" onClick={() => remove(m.id)}>
              <Trash2 className="h-4 w-4 opacity-60" />
            </button>
          </li>
        ))}
        {mine.length === 0 &&
          [0, 1, 2].map((i) => <li key={i} className="h-12 border-b border-ink/70" />)}
      </ul>
      <div className="mt-3 flex justify-end">
        <SaveBadge status={status} />
      </div>
      <p className="mt-8 text-center font-caps text-4xl font-bold leading-tight text-ink">
        BELIEVE IN <span className="text-royal">YOURSELF</span>
      </p>
    </section>
  );
}
