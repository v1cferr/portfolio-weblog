import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { parseStreak } = await import("@/lib/duolingo");

/** The fields this site reads, as the public profile returned them on 2026-12-10. */
const profile = (user: Record<string, unknown>) => ({
  users: [
    {
      id: 1,
      streak: 652,
      learningLanguage: "en",
      fromLanguage: "pt",
      streakData: { currentStreak: { length: 652, startDate: "2024-12-10", endDate: "2026-12-10" } },
      ...user,
    },
  ],
});

describe("parseStreak", () => {
  it("reads the length, the start date and the course", () => {
    expect(parseStreak(profile({}))).toEqual({ days: 652, since: "2024-12-10", course: "en" });
  });

  it("prefers the current streak's length over the top-level number", () => {
    expect(parseStreak(profile({ streak: 1 }))?.days).toBe(652);
  });

  it("falls back to the top-level number when the current streak has no length", () => {
    expect(parseStreak(profile({ streak: 10, streakData: { currentStreak: { startDate: "2026-12-01" } } }))?.days).toBe(10);
  });

  it("is undefined for the empty object a wrong `fields` filter returns", () => {
    expect(parseStreak({})).toBeUndefined();
  });

  it("is undefined without a user", () => {
    expect(parseStreak({ users: [] })).toBeUndefined();
  });

  it("is undefined when the streak is broken (no current streak)", () => {
    expect(parseStreak(profile({ streak: 0, streakData: { currentStreak: null } }))).toBeUndefined();
  });

  it("rejects garbage", () => {
    expect(parseStreak(null)).toBeUndefined();
    expect(parseStreak("652")).toBeUndefined();
    expect(
      parseStreak(profile({ streakData: { currentStreak: { length: "652", startDate: "2024-12-10" } }, streak: "652" }))
    ).toBeUndefined();
    expect(parseStreak(profile({ streakData: { currentStreak: { length: 652, startDate: "<script>" } } }))).toBeUndefined();
    expect(parseStreak(profile({ learningLanguage: "<b>en</b>" }))).toBeUndefined();
  });
});
