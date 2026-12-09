import { localize } from "@workspace/content";
import { ScrollTextIcon } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { Morph } from "@/components/morph";
import { PageHeader } from "@/components/page-header";
import { CopyLink } from "@/components/anchor/copy-link";
import { NAV_FORWARD, PageTransition } from "@/components/page-transition";
import { DecisionMeta } from "@/features/decisions/decision-meta";
import { Link } from "@/i18n/navigation";
import { decisionPath } from "@/lib/decision-links";
import { getDecisions } from "@/lib/decisions";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph, siteOpenGraphImages } from "@/lib/metadata";
import { SectionJsonLd } from "@/components/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Decisions");
  return {
    title: t("title"),
    description: `${t("description")} ${t("descriptionInfo")}`,
    alternates: pageAlternates(locale, "/decisions"),
    openGraph: { type: "website", ...pageOpenGraph(locale, "/decisions"), images: await siteOpenGraphImages(locale) },
  };
}

/** The decision log: every architecture decision record, newest first, with why it matters. */
export default async function DecisionsPage() {
  const locale = await getLocale();
  const t = await getTranslations("Decisions");
  const decisions = getDecisions();

  return (
    <PageTransition>
      <SectionJsonLd namespace="Decisions" path="/decisions" />
      <PageHeader
        source={{ path: "../docs/decisions", name: "decisions" }}
        icon={ScrollTextIcon}
        title={t("title")}
        description={t("description")}
        info={t("descriptionInfo")}
      />

      <ol aria-label={t("list")} className="max-w-3xl space-y-4">
        {decisions.map((decision) => {
          const why = decision.why === undefined ? undefined : localize(decision.why, locale);
          return (
            <li
              key={decision.number}
              id={`adr-${decision.number}`}
              data-anchor=""
              className="group/anchor glass glass-hover space-y-3 rounded-2xl border p-5 sm:p-6"
            >
              <DecisionMeta decision={decision} />
              <div className="flex items-start gap-1">
                <h2
                  id={`adr-${decision.number}-title`}
                  className="font-display text-xl leading-snug font-semibold tracking-tight text-balance"
                >
                  <Morph kind="decision" id={decision.number}>
                    <Link
                      href={decisionPath(decision.number)}
                      transitionTypes={NAV_FORWARD}
                      className="w-fit underline-offset-4 hover:underline"
                      lang="en-us"
                    >
                      {decision.title}
                    </Link>
                  </Morph>
                </h2>
                <CopyLink id={`adr-${decision.number}`} nameId={`adr-${decision.number}-title`} className="mt-0.5" />
              </div>
              {why !== undefined && (
                <p className="leading-relaxed text-pretty text-muted-foreground" lang={why.locale}>
                  {why.value}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </PageTransition>
  );
}
