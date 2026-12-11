import { AwardIcon, BriefcaseBusinessIcon, FolderGit2Icon, HashIcon, PenLineIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { CountUp } from "@/components/motion/count-up";
import { SectionHeading } from "@/components/page-header";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";

/**
 * A few counts for the About page, all derived from content at build time,
 * so they never go stale and never need writing.
 */
export async function AboutNumbers() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("About")]);
  const content = getContent();
  const experiences = content.getExperiences();
  const firstYear = experiences
    .map((experience) => experience.positions[0]?.start)
    .filter((start): start is string => start !== undefined)
    .sort()[0]
    ?.slice(0, 4);
  const stats = [
    { value: experiences.length, label: t("numbers.experiences"), href: "/career", icon: BriefcaseBusinessIcon },
    { value: content.getProjects().length, label: t("numbers.projects"), href: "/projects", icon: FolderGit2Icon },
    { value: content.getPosts(locale).length, label: t("numbers.posts"), href: "/weblog", icon: PenLineIcon },
    { value: content.getCertifications().length, label: t("numbers.certificates"), href: "/education#certifications", icon: AwardIcon },
  ].filter((stat) => stat.value > 0);
  if (stats.length === 0) return null;

  return (
    <section aria-labelledby="numbers" data-testid="about-numbers">
      <SectionHeading id="numbers" level={3} icon={HashIcon}>
        {t("numbers.title")}
      </SectionHeading>
      {/* A list of links, not a <dl>: a definition list may not have links around its terms. */}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.href} className="glass rounded-xl border">
            <Link href={stat.href} className="group/link flex flex-col gap-0.5 p-3 hover:text-foreground">
              <stat.icon aria-hidden strokeWidth={1.75} className="icon-lift size-4 text-primary" />
              <CountUp value={stat.value} className="font-mono text-2xl font-semibold tabular-nums" />
              <span className="text-xs text-muted-foreground">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      {firstYear !== undefined && <p className="mt-2 text-xs text-muted-foreground">{t("numbers.since", { year: firstYear })}</p>}
    </section>
  );
}
