export const dateSearch = (s: Record<string, unknown>): { date?: string | undefined } => {
  const d = s["date"];
  return { date: typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : undefined };
};
