import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

export function todayISO(d = new Date()) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
}

export function addDays(iso: string, n: number) {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return todayISO(d);
}

export function prettyDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  return data.session?.user.id ?? null;
}

/**
 * Loads one dated journal entry for a section and auto-saves every change
 * (debounced) back to the database.
 */
export function useEntry<T extends object>(
  section: string,
  date: string,
  initial: T,
  toSearch: (d: T) => string,
) {
  const [data, setData] = useState<T>(initial);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [loading, setLoading] = useState(true);
  const dirty = useRef(false);
  const latest = useRef<T>(initial);
  const initialRef = useRef(initial);
  const searchRef = useRef(toSearch);
  searchRef.current = toSearch;

  const persist = useCallback(
    async (value: T) => {
      const uid = await currentUserId();
      if (!uid) return;
      setStatus("saving");
      const { error } = await supabase.from("entries").upsert(
        {
          user_id: uid,
          section,
          entry_date: date,
          data: value as never,
          search_text: searchRef.current(value),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,section,entry_date" },
      );
      setStatus(error ? "error" : "saved");
    },
    [section, date],
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    dirty.current = false;
    supabase
      .from("entries")
      .select("data")
      .eq("section", section)
      .eq("entry_date", date)
      .maybeSingle()
      .then(({ data: row }) => {
        if (!alive) return;
        const v = { ...initialRef.current, ...((row?.data as T) ?? {}) };
        setData(v);
        latest.current = v;
        setStatus(row ? "saved" : "idle");
        setLoading(false);
      });
    return () => {
      alive = false;
      if (dirty.current) {
        dirty.current = false;
        void persist(latest.current);
      }
    };
  }, [section, date, persist]);

  useEffect(() => {
    if (!dirty.current) return;
    const t = setTimeout(() => {
      dirty.current = false;
      void persist(latest.current);
    }, 700);
    return () => clearTimeout(t);
  }, [data, persist]);

  const update = useCallback((fn: (prev: T) => T) => {
    setData((prev) => {
      const next = fn(prev);
      latest.current = next;
      dirty.current = true;
      return next;
    });
    setStatus("saving");
  }, []);

  return { data, update, status, loading };
}
