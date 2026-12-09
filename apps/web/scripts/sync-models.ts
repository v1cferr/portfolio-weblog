/**
 * Refreshes content/now/models.yaml from the owner's OpenRouter usage
 * (docs/guides/now-models.md):
 *
 *   OPENROUTER_MANAGEMENT_KEY=... pnpm now:models
 *
 * Reads the last 30 days of activity (a management key is required), keeps
 * the top models by tokens and writes them as `source: openrouter` items,
 * next to the manual ones, which are never touched. Only model names and
 * links are written or printed: never tokens, spend or the key. The weekly
 * workflow (.github/workflows/now-models.yml) runs it and opens a PR.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { findContentRoot } from "@workspace/content";

import { mergeModels, modelNames, rankActivity, rankedModels } from "../src/lib/now-models-sync";

const API = "https://openrouter.ai/api/v1";

const key = process.env.OPENROUTER_MANAGEMENT_KEY?.trim();
if (key === undefined || key === "") {
  console.error("OPENROUTER_MANAGEMENT_KEY is not set: create a management key at https://openrouter.ai/settings/management-keys.");
  process.exit(1);
}

async function getJson(url: string, auth?: string): Promise<unknown> {
  const response = await fetch(url, { headers: auth === undefined ? {} : { Authorization: `Bearer ${auth}` } });
  // The status only: the body of an auth error could echo request details.
  if (!response.ok) throw new Error(`GET ${new URL(url).pathname} failed with HTTP ${String(response.status)}`);
  return response.json();
}

try {
  const ids = rankActivity(await getJson(`${API}/activity`, key));
  if (ids.length === 0) {
    console.warn("No OpenRouter activity in the last 30 days; models.yaml is left as it is.");
    process.exit(0);
  }
  const ranked = rankedModels(ids, modelNames(await getJson(`${API}/models`)));

  const file = path.join(findContentRoot(), "now", "models.yaml");
  const today = new Date().toISOString().slice(0, 10);
  const { text, changed } = mergeModels(readFileSync(file, "utf8"), ranked, today);
  if (!changed) {
    console.warn("models.yaml is up to date.");
    process.exit(0);
  }
  writeFileSync(file, text);
  console.warn(`Updated ${path.relative(process.cwd(), file)} with: ${ranked.map((model) => model.name).join(", ")}`);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
