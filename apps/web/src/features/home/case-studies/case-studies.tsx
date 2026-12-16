import { localize } from "@workspace/content";
import { ArrowRightIcon, ClipboardCheckIcon, type LucideIcon, ReceiptTextIcon, ServerIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { SectionHeading } from "@/components/page-header";
import { NAV_SECTION } from "@/components/page-transition";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";

import { HOME_CASE_STUDIES, type HomeCaseStudy, pick, pickList } from "./data";
import { SystemDiagram } from "./system-diagram";

const anchor = (project: string) => `case-${project}`;

/** Each case study's heading icon (ADR 0007: every section heading has one). */
export const CASE_ICONS: Record<string, LucideIcon> = {
  "inscricoes-vs-editais": ClipboardCheckIcon,
  "comprovantes-pre-check": ReceiptTextIcon,
  "fai-ai-platform": ServerIcon,
};

function resolve() {
  const content = getContent();
  return HOME_CASE_STUDIES.flatMap((study) => {
    const project = content.getProject(study.project);
    return project === undefined ? [] : [{ study, project }];
  });
}

/**
 * The first screen's proof: three large case studies instead of the chips,
 * each its title, hook and proof line, leading to the full case study below.
 */
export async function CaseStudyIndex() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home.caseStudies")]);
  const studies = resolve();
  if (studies.length === 0) return null;

  return (
    <section aria-labelledby="case-studies" className="mt-8 md:mt-7">
      <h2 id="case-studies" className="mb-3 font-mono text-xs font-semibold tracking-widest uppercase">
        {t("title")}
      </h2>
      <ol className="grid gap-3 md:grid-cols-3 md:gap-4">
        {studies.map(({ project }, index) => {
          const hook = project.hook === undefined ? localize(project.summary, locale) : localize(project.hook, locale);
          const proof = project.proof === undefined ? undefined : localize(project.proof, locale);
          return (
            <li key={project.id} className="case-card group/case relative" data-case={project.id}>
              <a href={`#${anchor(project.id)}`} className="flex h-full flex-col gap-1.5 px-4 py-3 md:px-5">
                <span aria-hidden className="case-card-number font-display text-2xl leading-none">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-display text-lg leading-tight font-semibold text-balance md:text-xl">{project.title}</span>
                <span className="text-sm text-pretty" lang={hook.locale}>
                  {hook.value}
                </span>
                {proof !== undefined && (
                  <span className="mt-auto pt-1 font-mono text-xs" lang={proof.locale} data-proof="">
                    {proof.value}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The three case studies in full: problem, approach, decisions, how it is measured, result, limits. */
export async function CaseStudies() {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home.caseStudies")]);
  const studies = resolve();
  if (studies.length === 0) return null;

  return (
    <section aria-labelledby="case-studies-full" className="mt-20 space-y-16 md:mt-28 md:space-y-24">
      <h2 id="case-studies-full" className="sr-only">
        {t("fullTitle")}
      </h2>
      {studies.map(({ study, project }, index) => (
        <CaseStudy key={project.id} study={study} title={project.title} number={index + 1} locale={locale} t={t} />
      ))}
    </section>
  );
}

function CaseStudy({
  study,
  title,
  number,
  locale,
  t,
}: {
  study: HomeCaseStudy;
  title: string;
  number: number;
  locale: string;
  t: Awaited<ReturnType<typeof getTranslations<"Home.caseStudies">>>;
}) {
  const id = anchor(study.project);
  const loc = locale as "en-us";
  const rows: { key: string; label: string; body: ReactNode }[] = [];
  const text = (value: { value: string; locale: string }) => (
    <p className="text-pretty" lang={value.locale}>
      {value.value}
    </p>
  );
  const list = (value: { value: string[]; locale: string }) =>
    value.value.length === 1 ? (
      text({ value: value.value[0] ?? "", locale: value.locale })
    ) : (
      <ul className="case-list space-y-2" lang={value.locale}>
        {value.value.map((item) => (
          <li key={item} className="text-pretty">
            {item}
          </li>
        ))}
      </ul>
    );

  rows.push({ key: "problem", label: t("fields.problem"), body: text(pick(study.problem, loc)) });
  rows.push({ key: "approach", label: t("fields.approach"), body: text(pick(study.approach, loc)) });
  rows.push({ key: "decisions", label: t("fields.decisions"), body: list(pickList(study.decisions, loc)) });
  if (study.measured !== undefined) rows.push({ key: "measured", label: t("fields.measured"), body: list(pickList(study.measured, loc)) });
  if (study.result !== undefined) rows.push({ key: "result", label: t("fields.result"), body: list(pickList(study.result, loc)) });
  if (study.limits !== undefined) rows.push({ key: "limits", label: t("fields.limits"), body: list(pickList(study.limits, loc)) });

  return (
    <article aria-labelledby={id} className="case-study" data-case-study={study.project}>
      <p aria-hidden className="case-card-number mb-1 font-display text-5xl leading-none md:text-6xl">
        {String(number).padStart(2, "0")}
      </p>
      <SectionHeading id={id} level={3} icon={CASE_ICONS[study.project]}>
        <span className="text-3xl md:text-4xl">{title}</span>
      </SectionHeading>
      <dl className="grid gap-x-10 gap-y-5 md:grid-cols-[11rem_1fr]">
        {rows.map((row) => (
          <div key={row.key} className="contents" data-field={row.key}>
            <dt className="case-field-label font-mono text-xs font-semibold tracking-widest uppercase md:pt-1">{row.label}</dt>
            <dd className="max-w-3xl text-base md:text-lg">{row.body}</dd>
          </div>
        ))}
      </dl>
      {study.diagram !== undefined && <SystemDiagram stages={study.diagram} id={id} />}
      <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
        <Link
          href={`/projects/${study.project}`}
          transitionTypes={NAV_SECTION}
          className="group/link inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4"
        >
          {t("projectPage")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
        </Link>
        <Link
          href={`/evals#${study.project}`}
          className="group/link inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4"
        >
          {t("evalsLink")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
        </Link>
      </p>
    </article>
  );
}
