export const dateSearch = (s: Record<string, unknown>): { date?: string } => ({
  date: typeof s.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s.date) ? s.date : undefined,
});
