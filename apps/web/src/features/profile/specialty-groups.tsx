import { localize, type Locale, type LocalizedText } from "@workspace/content";
import { Badge } from "@workspace/ui/components/badge";

/**
 * The owner's focus on the home hero, from `specialties` in profile.yaml: a short
 * label per group ("Build", "Ship") and one chip per term. The chips carry the
 * accent color so they read before the neutral stack chips below them; the terms
 * stay in English, as they are used in the field.
 */
export function SpecialtyGroups({
  groups,
  locale,
  label,
}: {
  groups: readonly { label: LocalizedText; items: readonly string[] }[];
  locale: Locale;
  label: string;
}) {
  if (groups.length === 0) return null;
  return (
    <dl
      id="focus"
      aria-label={label}
      className="grid scroll-mt-24 grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5 sm:gap-x-4 sm:gap-y-2"
    >
      {groups.map((group) => {
        const title = localize(group.label, locale);
        return (
          <div key={title.value} className="contents">
            <dt className="font-mono text-[0.6875rem] tracking-widest text-muted-foreground uppercase sm:text-xs" lang={title.locale}>
              {title.value}
            </dt>
            <dd>
              <ul className="flex flex-wrap gap-1 sm:gap-1.5" lang="en-us">
                {group.items.map((item) => (
                  <li key={item}>
                    <Badge
                      variant="outline"
                      className="h-auto border-brand/40 bg-brand/10 px-2 py-0.5 font-mono text-xs text-foreground sm:px-2.5 sm:py-1 sm:text-sm"
                    >
                      {item}
                    </Badge>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
