import "server-only";

import { readFileSync } from "node:fs";
import path from "node:path";

import { parse } from "yaml";

/** The groups of evals/profile-chat.yaml, in the order the evals page lists them. */
export const CHAT_EVAL_GROUPS = ["questions", "vague", "offTopic", "faithfulness", "uncited", "injections", "unknowns"] as const;
export type ChatEvalGroup = (typeof CHAT_EVAL_GROUPS)[number];

/**
 * How many cases each group of the site chat's eval set has, counted from the
 * file itself (evals/profile-chat.yaml), so the evals page never states a
 * number the set does not have. Read while the page is built: the page is
 * static, so the file is never read at request time.
 */
export function chatEvalCounts(): Record<ChatEvalGroup, number> {
  const file = path.join(process.cwd(), "evals", "profile-chat.yaml");
  const data = parse(readFileSync(file, "utf8")) as Partial<Record<ChatEvalGroup, unknown[]>>;
  return Object.fromEntries(CHAT_EVAL_GROUPS.map((group) => [group, data[group]?.length ?? 0])) as Record<ChatEvalGroup, number>;
}
