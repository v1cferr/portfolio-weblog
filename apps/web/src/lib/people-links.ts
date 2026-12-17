/** A person a text may name: a project's collaborator ("JP", with his LinkedIn). */
export interface NamedPerson {
  name: string;
  url?: string | undefined;
}

/** A run of plain text, or a person's name to link to their profile. */
export type PeoplePart = string | { name: string; url: string };

function escape(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Splits a sentence on the names of the people it mentions, so each name can
 * link to its profile ("JP and I wrote…" → [{ JP }, " and I wrote…"]). Only
 * whole words match ("JP" never inside "JPEG"), longer names first, and a
 * person without a URL stays plain text.
 */
export function splitPeople(text: string, people: readonly NamedPerson[]): PeoplePart[] {
  const linked = new Map<string, string>();
  for (const person of people) if (person.url !== undefined && person.name.length > 0) linked.set(person.name, person.url);
  if (linked.size === 0) return [text];

  const names = [...linked.keys()].sort((a, b) => b.length - a.length).map(escape);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${names.join("|")})(?![\\p{L}\\p{N}])`, "gu");
  const parts: PeoplePart[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const name = match[1] ?? "";
    const url = linked.get(name);
    if (url === undefined) continue;
    if (match.index > last) parts.push(text.slice(last, match.index));
    parts.push({ name, url });
    last = match.index + name.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length === 0 ? [text] : parts;
}
