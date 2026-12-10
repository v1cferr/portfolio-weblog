import { Badge } from "@workspace/ui/components/badge";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { NAV_BACK, PageTransition } from "@/components/page-transition";
import { PartialDate } from "@/components/date-range";
import { FallbackNotice } from "@/components/fallback-notice";
import { JsonLd } from "@/components/json-ld";
import { ReviewNotice } from "@/components/review-notice";
import { Morph } from "@/components/morph";
import { RelatedContent } from "@/components/related-content";
import { SourceLink } from "@/components/source-link";
import { TechList } from "@/components/tech-list";
import { readingMinutes, renderMdx, type TocEntry } from "@/features/weblog/mdx";
import { PostTocAside, PostTocDisclosure } from "@/features/weblog/post-toc";
import { ReadingProgress } from "@/features/weblog/reading-progress";
import { Link } from "@/i18n/navigation";
import { localeNames } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { formatPartialDate } from "@/lib/dates";
import { languageTag } from "@/lib/i18n";
import { OG_IMAGE_ID, pageOpenGraph, publishDateMeta } from "@/lib/metadata";
import { absoluteUrl } from "@/lib/site";
import { breadcrumbJsonLd, PERSON_ID, WEBSITE_ID } from "@/lib/structured-data";

export const dynamicParams = false;

/** A post needs at least this many headings for "On this page" to help. */
const TOC_MIN_HEADINGS = 3;

export function generateStaticParams() {
  return getContent()
    .getPostSlugs()
    .map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/weblog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getLocale();
  const post = getContent().getPost(slug, locale);
  if (post === undefined) return {};
  // hreflang only for real translations; a fallback page points its canonical at the original.
  const languages = Object.fromEntries(post.availableLocales.map((l) => [languageTag(l), `/${l}/weblog/${slug}`]));
  return {
    title: post.frontmatter.title,
    description: post.frontmatter.summary,
    alternates: { canonical: `/${post.locale}/weblog/${slug}`, languages },
    // og:url follows the canonical; the card comes from opengraph-image.tsx in this segment.
    openGraph: {
      type: "article",
      ...pageOpenGraph(post.locale, `/weblog/${slug}`),
      authors: [absoluteUrl(`/${locale}/about`)],
      title: post.frontmatter.title,
      description: post.frontmatter.summary,
      ...(post.frontmatter.publishedAt !== undefined && { publishedTime: post.frontmatter.publishedAt }),
      ...(post.frontmatter.updatedAt !== undefined && { modifiedTime: post.frontmatter.updatedAt }),
      tags: post.frontmatter.tags,
    },
    other: publishDateMeta(post.frontmatter.publishedAt),
  };
}

export default async function PostPage({ params }: PageProps<"/[locale]/weblog/[slug]">) {
  const { slug } = await params;
  const locale = await getLocale();
  const [t, common, nav] = await Promise.all([getTranslations("Weblog"), getTranslations("Common"), getTranslations("Nav")]);
  const post = getContent().getPost(slug, locale);
  if (post === undefined) notFound();
  const fm = post.frontmatter;
  const toc: TocEntry[] = [];
  const body = await renderMdx(post.body, { toc });
  const showToc = toc.length >= TOC_MIN_HEADINGS;
  const others = post.availableLocales.filter((l) => l !== post.locale);

  // The canonical URL is the post's own language; image is its share card.
  const url = absoluteUrl(`/${post.locale}/weblog/${slug}`);
  const author = { "@type": "Person", "@id": PERSON_ID, name: getContent().getProfile().name, url: absoluteUrl(`/${locale}/about`) };
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: fm.title,
    description: fm.summary,
    inLanguage: languageTag(post.locale),
    datePublished: fm.publishedAt,
    dateModified: fm.updatedAt ?? fm.publishedAt,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: absoluteUrl(`/${post.locale}/weblog/${slug}/opengraph-image/${OG_IMAGE_ID}`),
    author,
    publisher: author,
    isPartOf: { "@id": WEBSITE_ID },
    keywords: fm.tags.join(", "),
  };
  const breadcrumb = breadcrumbJsonLd(locale, [
    { name: nav("weblog"), path: "/weblog" },
    { name: fm.title, path: `/weblog/${slug}` },
  ]);

  return (
    <PageTransition as="article">
      <JsonLd data={jsonLd} />
      <JsonLd data={breadcrumb} />
      <ReadingProgress targetId="post-text" />
      {/* The text sits on a plain surface, away from the dot grid; on wide screens the contents list takes the gutter. */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_13rem] lg:items-start lg:gap-10 xl:gap-14">
        <div className="reading-surface min-w-0">
          <header className="mb-10 max-w-3xl space-y-4">
            <Link href="/weblog" transitionTypes={NAV_BACK} className="font-mono text-xs text-muted-foreground hover:text-foreground">
              ← {nav("weblog")}
            </Link>
            <p className="font-mono text-xs tracking-wide text-lane-writing uppercase">{t(`category.${fm.category}`)}</p>
            <Morph kind="post" id={slug}>
              <h1
                className="w-fit font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-5xl"
                lang={post.locale}
              >
                {fm.title}
              </h1>
            </Morph>
            <p className="text-xl text-pretty text-muted-foreground" lang={post.locale}>
              {fm.summary}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {fm.publishedAt !== undefined && <PartialDate date={fm.publishedAt} />}
              {fm.updatedAt !== undefined && (
                <span className="font-mono text-xs">{t("updated", { date: formatPartialDate(fm.updatedAt, locale) })}</span>
              )}
              <span className="font-mono text-xs">{readingMinutes(post.body)} min</span>
              {others.length > 0 && (
                <span className="text-xs">
                  {t("availableIn")}{" "}
                  {others.map((l) => (
                    <a
                      key={l}
                      href={`/${l}/weblog/${slug}`}
                      hrefLang={languageTag(l)}
                      lang={l}
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {localeNames[l]}
                    </a>
                  ))}
                </span>
              )}
            </div>
          </header>

          {fm.status === "review" && <ReviewNotice />}
          {post.isFallback && <FallbackNotice requested={locale} actual={post.locale} />}

          {showToc && <PostTocDisclosure entries={toc} label={t("onThisPage")} stateId="post-toc" />}

          <div id="post-text" className="prose-hub" lang={post.locale}>
            {body}
          </div>

          <footer className="mt-12 max-w-3xl space-y-6 border-t pt-8">
            {fm.tags.length > 0 && (
              <ul className="flex flex-wrap gap-1.5" aria-label={t("tags")}>
                {fm.tags.map((tag) => (
                  <li key={tag}>
                    <Badge variant="secondary" asChild className="font-mono font-normal">
                      <Link href={`/weblog/tags/${tag}`}>#{tag}</Link>
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <TechList ids={fm.technologies} label={common("technologies")} />
            <SourceLink file={post.file} />
          </footer>
        </div>
        {showToc && (
          <aside className="hidden h-full lg:block">
            <PostTocAside entries={toc} label={t("onThisPage")} />
          </aside>
        )}
      </div>

      <RelatedContent id={slug} />
    </PageTransition>
  );
}
