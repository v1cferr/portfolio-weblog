import "server-only";

import { cache } from "react";

/*
 * The owner's Duolingo streak, read from their public profile on the server
 * (ADR 0023). Duolingo has no official API: this is the endpoint its own web
 * app reads, with no credentials. Only the streak length, its start date and
 * the course leave this module, and anything unexpected becomes `undefined`,
 * so About simply renders without the line.
 */

/** The streak changes once a day; visitors share one answer for six hours. */
export const DUOLINGO_REVALIDATE_SECONDS = 21_600;

/** Builds made with GITHUB_FIXTURES=1 (CI and the e2e suite) stay offline: they read this instead. */
const FIXTURES = process.env.GITHUB_FIXTURES === "1";
export const FIXTURE_STREAK: Streak = { days: 652, since: "2024-12-10", course: "en" };

export type Streak = {
  /** Days in a row, today included when the practice is done. */
  days: number;
  /** The first day of the current streak, YYYY-MM-DD. */
  since: string;
  /** The language being learned, as Duolingo codes it ("en"). */
  course: string;
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const COURSE = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** The streak from the profile endpoint's body, or undefined when its shape is not the one this site knows. */
export function parseStreak(body: unknown): Streak | undefined {
  if (!isRecord(body) || !Array.isArray(body.users)) return undefined;
  const user: unknown = body.users[0];
  if (!isRecord(user)) return undefined;

  const current = isRecord(user.streakData) && isRecord(user.streakData.currentStreak) ? user.streakData.currentStreak : undefined;
  const days = current?.length ?? user.streak;
  const since = current?.startDate;
  const course = user.learningLanguage;

  if (typeof days !== "number" || !Number.isInteger(days) || days < 1 || days > 100_000) return undefined;
  if (typeof since !== "string" || !DATE.test(since) || Number.isNaN(Date.parse(since))) return undefined;
  if (typeof course !== "string" || !COURSE.test(course)) return undefined;
  return { days, since, course };
}

let warned = false;
function warnOnce(message: string) {
  if (warned) return;
  warned = true;
  console.warn(`Duolingo streak unavailable: ${message}`);
}

/** The owner's current streak, at most once per render; undefined on any failure. */
export const getDuolingoStreak = cache(async (username: string): Promise<Streak | undefined> => {
  if (FIXTURES) return FIXTURE_STREAK;
  try {
    const url = `https://www.duolingo.com/2017-06-30/users?username=${encodeURIComponent(username)}`;
    const response = await fetch(url, {
      // No `fields=` filter: a wrong one makes the endpoint answer an empty object.
      headers: { "User-Agent": "Mozilla/5.0 (compatible; v1cferr.dev)", Accept: "application/json" },
      next: { revalidate: DUOLINGO_REVALIDATE_SECONDS, tags: ["duolingo"] },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      warnOnce(`the profile answered ${String(response.status)}`);
      return undefined;
    }
    const streak = parseStreak(await response.json());
    if (streak === undefined) warnOnce("the profile has an unexpected shape");
    return streak;
  } catch (error) {
    warnOnce(error instanceof Error ? error.message : "unexpected error");
    return undefined;
  }
});
