import type { Experience, Organization } from "@workspace/content";
import { ArrowRightIcon, ChevronLeftIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { NAV_SECTION } from "@/components/page-transition";
import { OrganizationMark } from "@/features/career/organization-mark";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";
import { getDecisions } from "@/lib/decisions";

/** The latest start among an experience's positions ("YYYY" or "YYYY-MM"), for newest-first ordering. */
const latestStart = (experience: Experience) =>
  experience.positions.reduce((latest, position) => ((position.start ?? "") > latest ? (position.start ?? "") : latest), "");

/**
 * One line of proof under "Start here": the trajectory, the organizations the
 * owner has worked at, each with its short name and the year of its latest
 * start (newest first, each linking to its job page, a chevron pointing from
 * the older to the newer), then three links: the public projects and the
 * recorded decisions, counted from the content, and how this site was built.
 * Nothing here is typed by hand (owner, 2026-12-17).
 */
export async function ProofLine() {
  const t = await getTranslations("Home.proof");
  const content = getContent();
  const experiences = content.getExperiences();

  const jobs = [...experiences]
    .sort((a, b) => latestStart(b).localeCompare(latestStart(a)))
    .map((experience) => ({ experience, organization: content.getOrganization(experience.organization) }))
    .filter((job): job is { experience: Experience; organization: Organization } => job.organization?.logo !== undefined);
  const projects = content.getProjects().length;
  const decisions = getDecisions().length;

  return (
    <section aria-label={t("label")} className="mb-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-y py-5">
      {jobs.length > 0 && (
        <ul aria-label={t("organizations")} className="flex flex-wrap items-center gap-x-1 gap-y-1">
          {jobs.map(({ experience, organization }, index) => {
            const name = organization.shortName ?? organization.name;
            const year = latestStart(experience).slice(0, 4);
            return (
              <li key={experience.id} className="flex items-center gap-1">
                {index > 0 && <ChevronLeftIcon aria-hidden className="size-3.5 shrink-0 text-muted-foreground/60" />}
                <Link
                  href={`/career/${experience.id}`}
                  aria-label={year === "" ? name : `${name}, ${year}`}
                  title={organization.name}
                  className="group/org inline-flex min-h-11 items-center gap-2 rounded-xl pr-2 underline-offset-4 hover:underline"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center transition-transform group-hover/org:-translate-y-0.5 motion-reduce:transition-none">
                    <OrganizationMark organization={organization} />
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm font-medium" data-name="">
                      {name}
                    </span>
                    {year !== "" && (
                      <span className="font-mono text-xs text-muted-foreground" data-year="">
                        {year}
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <ul aria-label={t("facts")} className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-sm text-muted-foreground">
        <li data-fact="projects">
          <Link href="/projects" transitionTypes={NAV_SECTION} className="underline-offset-4 hover:text-foreground hover:underline">
            {t("projects", { count: projects })}
          </Link>
        </li>
        <li data-fact="decisions">
          <Link href="/decisions" transitionTypes={NAV_SECTION} className="underline-offset-4 hover:text-foreground hover:underline">
            {t("decisions", { count: decisions })}
          </Link>
        </li>
        <li>
          <Link
            href="/weblog/how-this-site-is-built"
            transitionTypes={NAV_SECTION}
            className="group/link inline-flex min-h-11 items-center gap-1 text-foreground underline-offset-4 hover:underline sm:min-h-0"
          >
            {t("howBuilt")} <ArrowRightIcon className="icon-fwd size-3.5" aria-hidden />
          </Link>
        </li>
      </ul>
    </section>
  );
}
