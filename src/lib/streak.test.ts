import { describe, expect, it } from "vitest";
import { computeStreak } from "./streak";

describe("checklist streak", () => {
  it("counts consecutive fully-completed days ending today", () => {
    expect(computeStreak(new Set(["2026-10-17", "2026-10-18", "2026-10-19"]), "2026-10-19")).toBe(3);
  });
  it("an unfinished today does not break yesterday's streak", () => {
    expect(computeStreak(new Set(["2026-10-17", "2026-10-18"]), "2026-10-19")).toBe(2);
  });
  it("a missed day resets the streak", () => {
    expect(computeStreak(new Set(["2026-10-15", "2026-10-16", "2026-10-18"]), "2026-10-19")).toBe(1);
  });
  it("is zero with no completed days", () => {
    expect(computeStreak(new Set(), "2026-10-19")).toBe(0);
  });
});
