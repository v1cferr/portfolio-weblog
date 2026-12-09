import { isMap, isSeq, parseDocument } from "yaml";

/*
 * The pure half of `pnpm now:models` (scripts/sync-models.ts): ranking the
 * models in the owner's OpenRouter activity and merging the top ones into
 * content/now/models.yaml. Manual items are never touched; only model names
 * and links are written, never tokens, spend or keys.
 */

/** How many models the sync keeps from OpenRouter. */
export const TOP_MODELS = 5;

/** A model picked from the activity, ready to be written. */
export interface RankedModel {
  /** OpenRouter model id (vendor/slug). */
  id: string;
  name: string;
  url: string;
}

const count = (value: unknown) => (typeof value === "number" && Number.isFinite(value) ? value : 0);

/**
 * The model ids of GET /api/v1/activity (`{ data: [{ model, prompt_tokens,
 * completion_tokens, ... }] }`), by prompt plus completion tokens, most used
 * first. Rows without a model are skipped; the ":free"-style variant suffix is
 * folded into its model. Ties keep the id order, so the result is stable.
 */
export function rankActivity(response: unknown, limit = TOP_MODELS): string[] {
  const rows = (response as { data?: unknown } | null)?.data;
  if (!Array.isArray(rows)) return [];
  const totals = new Map<string, number>();
  for (const row of rows as Record<string, unknown>[]) {
    const raw = typeof row.model === "string" && row.model !== "" ? row.model : row.model_permaslug;
    if (typeof raw !== "string" || raw === "") continue;
    const id = raw.split(":")[0] ?? raw;
    totals.set(id, (totals.get(id) ?? 0) + count(row.prompt_tokens) + count(row.completion_tokens));
  }
  return [...totals]
    .filter(([, tokens]) => tokens > 0)
    .sort(([a, x], [b, y]) => y - x || a.localeCompare(b))
    .slice(0, limit)
    .map(([id]) => id);
}

/** Display names from GET /api/v1/models (`{ data: [{ id, name }] }`), without the "Vendor: " prefix. */
export function modelNames(response: unknown): Map<string, string> {
  const rows = (response as { data?: unknown } | null)?.data;
  const names = new Map<string, string>();
  if (!Array.isArray(rows)) return names;
  for (const row of rows as Record<string, unknown>[]) {
    if (typeof row.id !== "string" || typeof row.name !== "string") continue;
    names.set(row.id, row.name.replace(/^[^:]+:\s*/, ""));
  }
  return names;
}

/** A ranked model with its display name (the id's slug when the catalog has none) and its OpenRouter page. */
export function rankedModels(ids: readonly string[], names: ReadonlyMap<string, string>): RankedModel[] {
  return ids.map((id) => ({ id, name: names.get(id) ?? id.split("/").at(-1) ?? id, url: `https://openrouter.ai/${id}` }));
}

/** Letters and digits only, lower case: "Qwen4-35B-A3B", "qwen/qwen4-35b-a3b" and "Qwen4 35B A3B" are one model. */
const loose = (text: string) => (text.split("/").at(-1) ?? text).toLowerCase().replace(/[^a-z0-9]/g, "");

/**
 * Merges the ranked models into the text of models.yaml: keeps every manual
 * item (comments included), replaces the "openrouter" ones with the ranked
 * list, skips a ranked model the owner already lists by hand or put under
 * `exclude`, keeps the item as written (its `why` and comments) when a model
 * is still ranked, and bumps `updatedAt` to `today` only when the items changed.
 */
export function mergeModels(source: string, ranked: readonly RankedModel[], today: string): { text: string; changed: boolean } {
  const doc = parseDocument(source);
  const items = doc.get("items");
  if (!isSeq(items)) throw new Error("models.yaml has no items list");
  const before = JSON.stringify(items.toJSON());

  const manual = items.items.filter((node) => !isMap(node) || node.get("source") !== "openrouter");
  const known = new Set(
    manual.flatMap((node) => {
      if (!isMap(node)) return [];
      return [node.get("name"), node.get("url")].filter((value): value is string => typeof value === "string").map(loose);
    })
  );
  const exclude = doc.get("exclude");
  const excluded = new Set(
    isSeq(exclude)
      ? exclude
          .toJSON()
          .filter((value): value is string => typeof value === "string")
          .map(loose)
      : []
  );
  // The bot's current items, by model, so one still ranked keeps the owner's `why` and comments.
  const previous = new Map(
    items.items.flatMap((node) => {
      if (!isMap(node) || node.get("source") !== "openrouter") return [];
      const url = node.get("url");
      return typeof url === "string" ? [[loose(url), node] as const] : [];
    })
  );
  const added = ranked
    .filter((model) => !known.has(loose(model.id)) && !known.has(loose(model.name)) && !excluded.has(loose(model.id)))
    .map((model) => {
      const kept = previous.get(loose(model.url));
      if (kept !== undefined) return kept;
      const node = doc.createNode({ name: model.name, url: model.url, runs: ["openrouter"], source: "openrouter" });
      // `runs: [openrouter]`, like the hand-written items.
      const runs = node.get("runs", true);
      if (isSeq(runs)) runs.flow = true;
      return node;
    });
  items.items = [...manual, ...added];

  const changed = JSON.stringify(items.toJSON()) !== before;
  if (changed) doc.set("updatedAt", today);
  return { text: doc.toString({ lineWidth: 0, flowCollectionPadding: false }), changed };
}
