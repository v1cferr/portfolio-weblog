import { type NamedPerson, splitPeople } from "@/lib/people-links";

/**
 * A sentence with the names of the people it mentions linked to their
 * profiles (owner, 2026-12-17: "JP", linked to his LinkedIn).
 */
export function PeopleText({ text, people }: { text: string; people: readonly NamedPerson[] }) {
  return splitPeople(text, people).map((part, index) =>
    typeof part === "string" ? (
      part
    ) : (
      <a key={index} href={part.url} target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
        {part.name}
      </a>
    )
  );
}
