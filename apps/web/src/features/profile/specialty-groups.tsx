import { localize, type Locale, type LocalizedText } from "@workspace/content";
import { badgeVariants } from "@workspace/ui/components/badge";
import { cn } from "@workspace/ui/lib/utils";
import { ArrowRightIcon } from "lucide-react";

import { InfoTip } from "@/components/info-tip";
import { Link } from "@/i18n/navigation";
import { describeEntity } from "@/lib/entities";

type Note = { note: LocalizedText; refs: readonly string[] };

const chip = cn(
  badgeVariants({ variant: "outline" }),
  "h-auto border-brand/40 bg-brand/10 px-1.5 py-px font-mono text-xs text-foreground sm:px-2.5 sm:py-1 sm:text-sm"
);

/**
 * The owner's focus on the home hero, from `specialties` in profile.yaml: a short
 * label per group ("Build", "Ship") and one chip per term. The chips carry the
 * accent color so they read before the neutral stack chips below them; the terms
 * stay in English, as they are used in the field.
 *
 * A chip with an entry in `specialtyNotes` opens a toggletip: a one-line note on
 * the term and links to the work that shows it, so the hero stays clean.
 */
export function SpecialtyGroups({
  groups,
  notes,
  locale,
  label,
  usedIn,
}: {
  groups: readonly { label: LocalizedText; items: readonly string[] }[];
  notes: Readonly<Record<string, Note>>;
  locale: Locale;
  label: string;
  /** Heading of the links in a note, e.g. "Where I use it". */
  usedIn: string;
}) {
  if (groups.length === 0) return null;
  return (
    <dl
      id="focus"
      aria-label={label}
      className="grid scroll-mt-24 grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 sm:gap-x-4 sm:gap-y-2"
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
                {group.items.map((item) => {
                  const entry = notes[item];
                  return (
                    <li key={item}>
                      {entry === undefined ? (
                        <span className={chip}>{item}</span>
                      ) : (
                        <InfoTip
                          trigger={item}
                          align="start"
                          className={cn(
                            chip,
                            "cursor-help underline decoration-brand/50 decoration-dotted underline-offset-4 hover:bg-brand/20 data-[state=open]:bg-brand/20"
                          )}
                        >
                          <FocusNote entry={entry} locale={locale} usedIn={usedIn} />
                        </InfoTip>
                      )}
                    </li>
                  );
                })}
              </ul>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

function FocusNote({ entry, locale, usedIn }: { entry: Note; locale: Locale; usedIn: string }) {
  const note = localize(entry.note, locale);
  const links = entry.refs.map((ref) => describeEntity(ref, locale)).filter((item) => item?.href !== undefined);
  return (
    <span className="flex flex-col gap-2">
      <span lang={note.locale}>{note.value}</span>
      {links.length > 0 && (
        <span className="flex flex-col gap-1">
          <span className="font-mono text-[0.6875rem] tracking-widest uppercase">{usedIn}</span>
          {links.map((item) => (
            <Link
              key={item?.id}
              href={item?.href ?? "/"}
              className="inline-flex items-center gap-1 text-foreground underline-offset-4 hover:underline"
            >
              <ArrowRightIcon aria-hidden className="size-3.5 shrink-0" />
              {item?.title}
            </Link>
          ))}
        </span>
      )}
    </span>
  );
}
