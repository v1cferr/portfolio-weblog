import { Button } from "@workspace/ui/components/button";
import { ArrowRightIcon, DownloadIcon, ExternalLinkIcon, FileTextIcon } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { PageHeader } from "@/components/page-header";
import { NAV_SECTION, PageTransition } from "@/components/page-transition";
import { SourceLink } from "@/components/source-link";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph } from "@/lib/metadata";

const SOURCE = "profile/profile.yaml";

/** The same story as the PDF, on the site. */
const ON_THE_SITE = [
  { href: "/career", key: "career" },
  { href: "/education", key: "education" },
  { href: "/projects", key: "projects" },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Cv");
  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(locale, "/cv"),
    openGraph: { type: "website", ...pageOpenGraph(locale, "/cv") },
  };
}

/**
 * Every CV link on the site lands here rather than on the PDF itself, so each
 * visit counts as a pageview: Web Analytics on the Hobby plan reads pageviews
 * but not custom events. The CSP forbids embedding the PDF (object-src and
 * frame-src are 'none'), so the page opens and downloads it.
 */
export default async function CvPage() {
  const t = await getTranslations("Cv");
  const cv = getContent().getProfile().cv;
  if (cv === undefined) notFound();
  const file = cv.split("/").at(-1);

  return (
    <PageTransition>
      <PageHeader source={{ path: SOURCE }} icon={FileTextIcon} title={t("title")} description={t("description")} />

      <div className="max-w-3xl space-y-12">
        <div id="pdf" className="glass flex flex-col gap-4 rounded-2xl border p-4 sm:flex-row sm:items-center sm:p-6">
          <FileTextIcon aria-hidden className="size-10 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 space-y-1">
            <p className="font-display text-xl font-semibold">{t("pdf")}</p>
            <p className="truncate font-mono text-sm text-muted-foreground">{file}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" className="h-11 rounded-full px-5">
              <a href={cv} target="_blank" rel="noreferrer">
                <ExternalLinkIcon aria-hidden />
                {t("open")}
              </a>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-11 rounded-full px-5">
              <a href={cv} download>
                <DownloadIcon aria-hidden />
                {t("download")}
              </a>
            </Button>
          </div>
        </div>

        <section aria-labelledby="on-the-site" className="space-y-3">
          <h2 id="on-the-site" className="font-mono text-xs tracking-wide text-muted-foreground uppercase">
            {t("onTheSite")}
          </h2>
          <ul className="sheet divide-y rounded-2xl border">
            {ON_THE_SITE.map(({ href, key }) => (
              <li key={key}>
                <Link
                  href={href}
                  transitionTypes={NAV_SECTION}
                  className="group/link flex min-h-11 items-center gap-3 px-4 py-3 underline-offset-4 hover:underline"
                >
                  <span className="flex-1">{t(key)}</span>
                  <ArrowRightIcon aria-hidden className="icon-fwd size-4 shrink-0 text-muted-foreground" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-12">
        <SourceLink file={SOURCE} />
      </div>
    </PageTransition>
  );
}
