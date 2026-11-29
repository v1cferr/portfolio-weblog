/**
 * The sample questions under `Ask.suggestions`, in display order. They are
 * keyed strings, not an array: precompiled messages only hold strings
 * (docs/architecture/i18n.md).
 */
export const SUGGESTION_KEYS = ["role", "nix", "rag", "security"] as const;

/** Reads the sample questions with a translator scoped to `Ask`. */
export function suggestions(t: (key: `suggestions.${(typeof SUGGESTION_KEYS)[number]}`) => string): string[] {
  return SUGGESTION_KEYS.map((key) => t(`suggestions.${key}`));
}
