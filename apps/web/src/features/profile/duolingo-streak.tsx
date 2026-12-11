import { getTranslations } from "next-intl/server";

import { CopyLink } from "@/components/anchor/copy-link";
import { uiIcons } from "@/generated/ui-icons";
import { Link } from "@/i18n/navigation";
import { getDuolingoStreak } from "@/lib/duolingo";

export const DUOLINGO_STREAK_ID = "duolingo-streak";

/**
 * The owner's Duolingo streak under their languages on About (ADR 0023). The
 * number never shows alone: the credit to the bot that keeps it alive sits on
 * the same line, visible, and links to its project page. Renders nothing when
 * Duolingo does not answer.
 */
export async function DuolingoStreak({ username, project }: { username: string; project: string }) {
  const streak = await getDuolingoStreak(username);
  if (streak === undefined) return null;
  const t = await getTranslations("About");
  const icon = uiIcons["si:duolingo"];

  return (
    <p
      id={DUOLINGO_STREAK_ID}
      data-anchor=""
      className="group/anchor mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-md text-sm text-muted-foreground"
    >
      {icon !== undefined && (
        <svg
          viewBox={icon.viewBox}
          fill={icon.hex}
          aria-hidden="true"
          focusable="false"
          className="size-4 shrink-0"
          // Trusted markup: generated at build time from Simple Icons.
          dangerouslySetInnerHTML={{ __html: icon.body }}
        />
      )}
      <span className="font-medium text-foreground tabular-nums">
        <time dateTime={streak.since} title={t("duolingoSince", { date: new Date(`${streak.since}T12:00:00Z`) })}>
          {t("duolingoStreak", { days: streak.days })}
        </time>
      </span>
      <span>
        {t.rich("duolingoCredit", {
          bot: (chunks) => (
            <Link href={`/projects/${project}`} className="underline decoration-dotted underline-offset-4 hover:text-foreground">
              {chunks}
            </Link>
          ),
        })}
      </span>
      <CopyLink id={DUOLINGO_STREAK_ID} name={t("duolingoStreak", { days: streak.days })} />
    </p>
  );
}
