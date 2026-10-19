import { Check, Loader2, AlertCircle } from "lucide-react";
import type { SaveStatus } from "@/lib/journal";
import { cn } from "@/lib/utils";

export function SaveBadge({ status, className }: { status: SaveStatus; className?: string }) {
  if (status === "idle") return null;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 text-xs font-bold shadow-sm",
        status === "saved" && "text-success",
        status === "saving" && "text-muted-foreground",
        status === "error" && "text-destructive",
        className,
      )}
      aria-live="polite"
    >
      {status === "saving" && <Loader2 className="h-3 w-3 animate-spin" />}
      {status === "saved" && <Check className="h-3 w-3" />}
      {status === "error" && <AlertCircle className="h-3 w-3" />}
      {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : "Not saved"}
    </span>
  );
}
