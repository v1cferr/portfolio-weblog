import { localize } from "@workspace/content";
import { FlaskConicalIcon, MessageCircleIcon } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { PageHeader, SectionHeading } from "@/components/page-header";
import { PageTransition } from "@/components/page-transition";
import { CASE_ICONS } from "@/features/home/case-studies/case-studies";
import { HOME_CASE_STUDIES, pickList } from "@/features/home/case-studies/data";
import { Link } from "@/i18n/navigation";
import { CHAT_EVAL_GROUPS, chatEvalCounts } from "@/lib/chat-evals";
import { getContent } from "@/lib/content";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Evals");
  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(locale, "/evals"),
    openGraph: { type: "website", ...pageOpenGraph(locale, "/evals") },
  };
}

/**
 * How the AI systems I show are evaluated (design gen-005). Only what the
 * content states: for each case study, what is checked, in the project's own
 * sentences, and what the checks found, in numbers the owner approved; for
 * this site's chat, the eval set's groups counted from the file. Where no
 * result is published, the page says so instead of a number.
 */
export default async function EvalsPage() {
  const locale = await getLocale();
  const t = await getTranslations("Evals");
  const content = getContent();
  const counts = chatEvalCounts();

  return (
    <PageTransition>
      <PageHeader icon={FlaskConicalIcon} title={t("title")} description={t("description")} />
      <div className="max-w-3xl space-y-14">
        {HOME_CASE_STUDIES.map((study) => {
          const project = content.getProject(study.project);
          if (project === undefined) return null;
          const measured = study.measured === undefined ? undefined : pickList(study.measured, locale);
          const results = study.results === undefined ? undefined : pickList(study.results, locale);
          const summary = localize(project.summary, locale);
          return (
            <section key={study.project} aria-labelledby={study.project} className="scroll-mt-24" data-evals={study.project}>
              <SectionHeading id={study.project} icon={CASE_ICONS[study.project]}>
                {project.title}
              </SectionHeading>
              <p className="mb-4 text-muted-foreground text-pretty" lang={summary.locale}>
                {summary.value}
              </p>
              <h3 className="mb-2 font-mono text-xs font-semibold tracking-widest uppercase">{t("checked")}</h3>
              {measured === undefined ? (
                <p>{t("nothingStated")}</p>
              ) : (
                <ul className="list-disc space-y-2 pl-5" lang={measured.locale}>
                  {measured.value.map((item) => (
                    <li key={item} className="text-pretty">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              <h3 className="mt-5 mb-2 font-mono text-xs font-semibold tracking-widest uppercase">{t("results")}</h3>
              {results === undefined ? (
                <p data-results="none">{t("noResults")}</p>
              ) : (
                <ul className="list-disc space-y-2 pl-5" lang={results.locale} data-results="">
                  {results.value.map((item) => (
                    <li key={item} className="text-pretty">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4">
                <Link href={`/projects/${study.project}`} className="font-medium underline underline-offset-4">
                  {t("projectPage")}
                </Link>
              </p>
            </section>
          );
        })}

        <section aria-labelledby="profile-chat" className="scroll-mt-24" data-evals="profile-chat">
          <SectionHeading id="profile-chat" icon={MessageCircleIcon}>
            {t("chat.title")}
          </SectionHeading>
          <p className="mb-4 text-pretty">{t("chat.intro")}</p>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
            {CHAT_EVAL_GROUPS.map((group) => (
              <div key={group} className="contents" data-group={group}>
                <dt className="font-mono text-sm font-semibold tabular-nums">{t("chat.cases", { count: counts[group] })}</dt>
                <dd className="text-pretty">{t(`chat.groups.${group}`)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-pretty">{t("chat.runs")}</p>
          <p className="mt-4">
            <Link href="/weblog/how-this-site-is-built" className="font-medium underline underline-offset-4">
              {t("chat.howBuilt")}
            </Link>
          </p>
        </section>
      </div>
    </PageTransition>
  );
}
