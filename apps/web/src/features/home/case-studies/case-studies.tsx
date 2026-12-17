import { ArrowRightIcon, ClipboardCheckIcon, RocketIcon, type LucideIcon, ReceiptTextIcon, ServerIcon, SparklesIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { IconChip } from "@/components/icon-chip";
import { NAV_SECTION } from "@/components/page-transition";
import { PeopleText } from "@/components/people-text";
import { AskButton } from "@/features/home/cta";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";

import { ConfigExcerpt } from "./config-excerpt";
import { HOME_CASE_STUDIES, pick, type Star } from "./data";
import { SystemDiagram } from "./system-diagram";

/** Each case study's icon (ADR 0007), shared with the evals page's headings. */
export const CASE_ICONS: Record<string, LucideIcon> = {
  "inscricoes-vs-editais": ClipboardCheckIcon,
  "comprovantes-pre-check": ReceiptTextIcon,
  "fai-ai-platform": ServerIcon,
};

const STAR_KEYS = ["situation", "task", "action", "result"] as const satisfies readonly (keyof Star)[];

/** A figure in a sentence: "241", "~280", "97%". */
const FIGURE = /(~?\d[\d.,]*%?)/;

/** Sets the figures of a result line in the mono face and the one accent colour (home-lambda.css). */
function withFigures(text: string) {
  return text.split(FIGURE).map((part, index) =>
    index % 2 === 1 ? (
      <span key={index} className="lambda-number">
        {part}
      </span>
    ) : (
      part
    )
  );
}

/**
 * The first screen's proof, result first (owner, 2026-12-16): one row per case
 * study with its title and one result line. A native <details> (no script
 * needed) opens the short STAR story, a button that asks the site's chat about
 * the project, the links to its page and its evals, a real excerpt of the
 * system's own configuration when there is one I can publish (the "touch of
 * declarative"), and, for one of them, the system diagram. The long story
 * lives on the project page.
 */
export async function CaseStudies() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home.caseStudies")]);
  const content = getContent();
  const studies = HOME_CASE_STUDIES.flatMap((study) => {
    const project = content.getProject(study.project);
    return project === undefined ? [] : [{ study, project }];
  });
  if (studies.length === 0) return null;

  return (
    <section aria-labelledby="case-studies" className="mt-8 md:mt-5">
      <h2
        id="case-studies"
        data-section-heading=""
        className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-widest uppercase"
      >
        <IconChip icon={RocketIcon} size="sm" className="size-6" />
        {t("title")}
      </h2>
      <ol className="space-y-2">
        {studies.map(({ study, project }, index) => {
          const id = `case-${project.id}`;
          const result = pick(study.result, locale);
          const Icon = CASE_ICONS[project.id];
          return (
            <li key={project.id} id={id} data-case={project.id} className="case-card scroll-mt-24">
              <details className="group/case" data-case-study={project.id}>
                <summary className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 px-4 py-3 md:grid-cols-[auto_minmax(0,18rem)_minmax(0,1fr)_auto] md:px-5">
                  {/* The proof cell: a hexagon, the shape the NixOS lambda is drawn from. */}
                  <span aria-hidden className="lambda-hex row-span-2 w-9 md:row-span-1">
                    <span className="lambda-number text-sm">{String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="flex items-center gap-2 font-display text-lg leading-tight font-semibold md:text-xl">
                    {Icon !== undefined && <Icon aria-hidden className="size-4 shrink-0" />}
                    {project.title}
                  </span>
                  <span
                    className="col-start-2 row-start-2 text-sm text-pretty md:col-start-3 md:row-start-1 md:text-base"
                    lang={result.locale}
                    data-result=""
                  >
                    {withFigures(result.value)}
                  </span>
                  <span
                    aria-hidden
                    className="case-diagram-toggle col-start-3 row-span-2 row-start-1 font-mono text-xl leading-none md:col-start-4 md:row-span-1"
                  >
                    +
                  </span>
                </summary>
                <div className="space-y-5 border-t border-dashed px-4 pt-4 pb-5 md:px-5">
                  <dl className="grid max-w-3xl gap-x-6 gap-y-2 sm:grid-cols-[7rem_1fr]">
                    {STAR_KEYS.map((key) => {
                      const line = pick(study.star[key], locale);
                      return (
                        <div key={key} className="contents" data-star={key}>
                          <dt className="case-field-label text-sm font-semibold tracking-widest uppercase sm:pt-0.5">{t(`star.${key}`)}</dt>
                          <dd className="text-pretty" lang={line.locale}>
                            <PeopleText text={line.value} people={project.collaborators} />
                          </dd>
                        </div>
                      );
                    })}
                  </dl>
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                    <AskButton
                      from="case_study"
                      question={t("askQuestion", { title: project.title })}
                      variant="outline"
                      className="min-h-11 rounded-full px-4"
                    >
                      <SparklesIcon aria-hidden className="icon-spin size-4" />
                      {t("ask")}
                    </AskButton>
                    <Link
                      href={`/projects/${project.id}`}
                      transitionTypes={NAV_SECTION}
                      className="group/link inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4"
                    >
                      {t("projectPage")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
                    </Link>
                    <Link
                      href={`/evals#${project.id}`}
                      className="group/link inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4"
                    >
                      {t("evalsLink")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
                    </Link>
                  </div>
                  {study.config !== undefined && <ConfigExcerpt config={study.config} id={id} />}
                  {study.diagram !== undefined && <SystemDiagram stages={study.diagram} id={id} />}
                </div>
              </details>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
