import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, prettyDate, todayISO } from "@/lib/journal";
import { cn } from "@/lib/utils";

export function DateBar({
  date,
  onChange,
  className,
}: {
  date: string;
  onChange: (d: string) => void;
  className?: string;
}) {
  const isToday = date === todayISO();
  return (
    <div className={cn("flex items-center justify-between gap-2 rounded-full bg-card/80 px-2 py-1 shadow-sm", className)}>
      <button aria-label="Previous day" className="rounded-full p-2 hover:bg-muted" onClick={() => onChange(addDays(date, -1))}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      <label className="relative flex-1 text-center text-sm font-bold">
        {isToday ? "Today · " : ""}
        {prettyDate(date)}
        <input
          type="date"
          value={date}
          max={todayISO()}
          onChange={(e) => e.target.value && onChange(e.target.value)}
          className="absolute inset-0 cursor-pointer opacity-0"
          aria-label="Pick a date"
        />
      </label>
      <button
        aria-label="Next day"
        disabled={isToday}
        className="rounded-full p-2 hover:bg-muted disabled:opacity-30"
        onClick={() => onChange(addDays(date, 1))}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}
