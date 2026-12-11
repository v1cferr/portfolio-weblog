import { localize, localizeList } from "@workspace/content";
import {
  ArrowRightIcon,
  AtSignIcon,
  BookOpenIcon,
  BriefcaseIcon,
  CalendarClockIcon,
  CoffeeIcon,
  CompassIcon,
  LanguagesIcon,
  LayersIcon,
  ListChecksIcon,
  MessageSquareQuoteIcon,
  PenLineIcon,
  QuoteIcon,
  RouteIcon,
  SparklesIcon,
  TargetIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { ExternalLink } from "@/components/external-link";
import { FallbackNotice } from "@/components/fallback-notice";
import { LinkGroups } from "@/components/link-groups";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { PageTransition } from "@/components/page-transition";
import { SocialLinks } from "@/components/social-links";
import { SourceLink } from "@/components/source-link";
import { TechList } from "@/components/tech-list";
import { AboutNumbers } from "@/features/profile/about-numbers";
import { Avatar } from "@/features/profile/avatar";
import { Credentials } from "@/features/profile/credentials";
import { Curiosities } from "@/features/profile/curiosities";
import { DuolingoStreak } from "@/features/profile/duolingo-streak";
import { RecommendationCard } from "@/features/profile/recommendations";
import { Trajectory } from "@/features/profile/trajectory";
import { Volunteering } from "@/features/profile/volunteering";
import { PostTocAside, PostTocDisclosure } from "@/features/weblog/post-toc";
import { ReadingProgress } from "@/features/weblog/reading-progress";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";
import { ownerTitle } from "@/lib/current-role";
import { formatPartialDate } from "@/lib/dates";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph } from "@/lib/metadata";
import { getNow } from "@/lib/now";
import { profilePageJsonLd } from "@/lib/structured-data";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("About");
  const profile = getContent().getProfile();
  const [firstName, ...lastNames] = profile.name.split(" ");
  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(locale, "/about"),
    openGraph: {
      type: "profile",
      ...pageOpenGraph(locale, "/about"),
      ...(firstName !== undefined && { firstName }),
      ...(lastNames.length > 0 && { lastName: lastNames.join(" ") }),
      username: profile.handle,
    },
  };
}

/** One chapter of the page: an h2 with its icon and copy-link, read by the index beside it. */
function Chapter({ id, icon, title, info, children }: { id: string; icon: LucideIcon; title: string; info?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-10 border-b pb-14 last:border-b-0 last:pb-0">
      <div>
        <SectionHeading id={id} icon={icon} info={info}>
          {title}
        </SectionHeading>
      </div>
      {children}
    </section>
  );
}

/** A small labelled block inside the "Now" card. */
function NowBlock({ icon: Glyph, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h3 className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Glyph className="size-3.5" aria-hidden />
        {title}
      </h3>
      {children}
    </div>
  );
}

const pageLink = "group/link inline-flex min-h-11 items-center gap-1 text-muted-foreground hover:text-foreground";

/**
 * The About page, in five chapters with an index beside them (2026-12-10):
 * who I am, now, path and education, recommendations, and outside work. Every
 * chapter and sub-section keeps its #id, so older deep links still land.
 */
export default async function AboutPage() {
  const locale = await getLocale();
  const [t, common, recs] = await Promise.all([getTranslations("About"), getTranslations("Common"), getTranslations("Recommendations")]);
  const content = getContent();
  const profile = content.getProfile();
  const about = localizeList(profile.about, locale);
  const focus = localizeList(profile.focus, locale);
  const motivation = localizeList(profile.motivation, locale);
  const principles = localizeList(profile.principles, locale);
  const studying = localizeList(profile.studying, locale);
  const summary = localize(profile.summary, locale);

  // "Now" and "Current stack" come from content, never from prose: the roles
  // still open, their technologies, and the newest post in this language.
  const current = content
    .getExperiences()
    .filter((experience) => experience.positions.at(-1)?.end === undefined)
    .map((experience) => ({
      experience,
      title: localize(experience.positions.at(-1)?.title ?? experience.summary, locale),
      organization: content.getOrganization(experience.organization)?.name,
    }));
  const stack = [...new Set(current.flatMap(({ experience }) => experience.technologies))];
  const latestPost = content.getPosts(locale)[0];
  const recommendations = content.getRecommendations();
  const updated = getNow().entries[0]?.date;

  const chapters = [
    { id: "who", text: t("chapters.who") },
    { id: "now", text: t("now") },
    { id: "path", text: t("chapters.path") },
    ...(recommendations.length > 0 ? [{ id: "recommendations", text: recs("title") }] : []),
    { id: "personal", text: t("chapters.personal") },
  ].map((chapter) => ({ ...chapter, depth: 2 as const }));

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(profilePageJsonLd(locale)) }} />
      <PageHeader
        source={{ path: "profile/profile.yaml", name: "profile" }}
        icon={UserRoundIcon}
        title={t("title")}
        description={ownerTitle(locale).value}
      />

      {about?.isFallback === true && <FallbackNotice requested={locale} actual={about.locale} />}

      {/* The TL;DR: who, what and where to follow, before any chapter. */}
      <div className="mb-12 grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_11rem]">
        <div className="space-y-5">
          <p className="max-w-2xl text-xl leading-relaxed text-pretty" lang={summary.locale} data-testid="about-summary">
            {summary.value}
          </p>
          <SocialLinks links={profile.links} label={t("elsewhere")} size="sm" tinted />
        </div>
        {profile.photo !== undefined && <Avatar name={profile.name} caption="victor@hub:~$ whoami" className="w-44" />}
      </div>

      <ReadingProgress targetId="about-chapters" />
      <PostTocDisclosure entries={chapters} label={t("onThisPage")} stateId="about-toc" testId="about-toc-mobile" />

      <div className="lg:grid lg:grid-cols-[12rem_minmax(0,1fr)] lg:items-start lg:gap-14">
        <aside className="hidden h-full lg:block">
          <PostTocAside entries={chapters} label={t("onThisPage")} testId="about-toc" />
        </aside>

        <div id="about-chapters" className="space-y-14">
          <Chapter id="who" icon={UserRoundIcon} title={t("chapters.who")}>
            <div className="max-w-3xl space-y-5 text-lg leading-relaxed" lang={about?.locale}>
              {about?.value.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            {motivation !== undefined && (
              <section aria-labelledby="motivation">
                <SectionHeading id="motivation" level={3} icon={SparklesIcon}>
                  {t("motivation")}
                </SectionHeading>
                <div className="max-w-3xl space-y-5 text-lg leading-relaxed" lang={motivation.locale}>
                  {motivation.value.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}

            {principles !== undefined && (
              <section aria-labelledby="principles">
                <SectionHeading id="principles" level={3} icon={ListChecksIcon}>
                  {t("principles")}
                </SectionHeading>
                <ol className="grid gap-3 sm:grid-cols-2" lang={principles.locale}>
                  {principles.value.map((item, index) => (
                    <li key={item} className="glass flex gap-3 rounded-xl border p-4">
                      <span aria-hidden className="font-mono text-xs text-lane-career tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}
          </Chapter>

          <Chapter id="now" icon={CompassIcon} title={t("now")}>
            <div className="glass space-y-5 rounded-2xl border p-5" data-testid="about-now">
              {updated !== undefined && (
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground" data-testid="about-now-updated">
                  <CalendarClockIcon className="size-3.5" aria-hidden />
                  <time dateTime={updated}>{t("updatedAt", { date: formatPartialDate(updated, locale) })}</time>
                </p>
              )}
              <div className="grid gap-6 sm:grid-cols-2">
                {current.length > 0 && (
                  <NowBlock icon={BriefcaseIcon} title={t("working")}>
                    <ul className="space-y-1">
                      {current.map(({ experience, title, organization }) => (
                        <li key={experience.id}>
                          <Link href={`/career/${experience.id}`} className="font-medium hover:text-lane-career" lang={title.locale}>
                            {title.value}
                          </Link>
                          {organization !== undefined && <span className="text-muted-foreground"> · {organization}</span>}
                        </li>
                      ))}
                    </ul>
                  </NowBlock>
                )}
                {studying !== undefined && (
                  <NowBlock icon={BookOpenIcon} title={t("studying")}>
                    <ul className="list-disc space-y-1 pl-5 marker:text-lane-study" lang={studying.locale}>
                      {studying.value.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </NowBlock>
                )}
                {focus !== undefined && (
                  <NowBlock icon={TargetIcon} title={t("focus")}>
                    <ul className="list-disc space-y-1 pl-5 marker:text-lane-project" lang={focus.locale}>
                      {focus.value.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </NowBlock>
                )}
                <div className="space-y-6">
                  {profile.languages.length > 0 && (
                    <section aria-labelledby="languages" className="space-y-1.5">
                      <h3 id="languages" className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <LanguagesIcon className="size-3.5" aria-hidden />
                        {t("languages")}
                      </h3>
                      <dl className="space-y-1">
                        {profile.languages.map((language) => {
                          const name = localize(language.name, locale);
                          const level = localize(language.level, locale);
                          return (
                            <div key={name.value} className="flex flex-wrap items-baseline gap-x-2">
                              <dt className="font-medium" lang={name.locale}>
                                {name.value}
                              </dt>
                              <dd className="text-sm text-muted-foreground" lang={level.locale}>
                                {level.value}
                              </dd>
                            </div>
                          );
                        })}
                      </dl>
                      {profile.duolingo !== undefined && (
                        <Suspense>
                          <DuolingoStreak username={profile.duolingo.username} project={profile.duolingo.project} />
                        </Suspense>
                      )}
                    </section>
                  )}
                  {latestPost !== undefined && (
                    <NowBlock icon={PenLineIcon} title={t("latestPost")}>
                      <Link href={`/weblog/${latestPost.slug}`} className="font-medium hover:text-lane-writing" lang={latestPost.locale}>
                        {latestPost.frontmatter.title}
                      </Link>
                    </NowBlock>
                  )}
                </div>
              </div>
              <ul className="flex flex-wrap gap-x-5 border-t pt-2 text-sm">
                {(
                  [
                    ["/now", t("nowLog")],
                    ["/next", t("next")],
                    ["/wow", t("wow")],
                    ["/weblog/how-this-site-is-built", t("howBuilt")],
                  ] as const
                ).map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className={pageLink}>
                      {label} <ArrowRightIcon className="icon-fwd size-3.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {stack.length > 0 && (
              <section aria-labelledby="stack">
                <SectionHeading id="stack" level={3} icon={LayersIcon} info={t("stackNote")}>
                  {t("stack")}
                </SectionHeading>
                <TechList ids={stack} label={common("technologies")} />
              </section>
            )}
          </Chapter>

          <Chapter id="path" icon={RouteIcon} title={t("chapters.path")}>
            {profile.trajectory.length > 0 && (
              <section id="trajectory" aria-label={t("trajectory")}>
                <Trajectory steps={profile.trajectory} label={t("trajectory")} />
              </section>
            )}
            <Credentials level={3} />
            <Volunteering level={3} />
            <AboutNumbers />
          </Chapter>

          {recommendations.length > 0 && (
            <Chapter id="recommendations" icon={MessageSquareQuoteIcon} title={recs("title")} info={recs("info")}>
              {/* Read by rows (1|2, 3|4…); each row is as tall as its tallest card, so no gaps open. */}
              <ul className="grid gap-4 md:grid-cols-2">
                {recommendations.map((item) => (
                  <li key={item.id}>
                    <RecommendationCard item={item} full />
                  </li>
                ))}
              </ul>
            </Chapter>
          )}

          <Chapter id="personal" icon={CoffeeIcon} title={t("chapters.personal")}>
            {profile.quotes.length > 0 && (
              <section aria-labelledby="quotes" className="max-w-3xl">
                <SectionHeading id="quotes" level={3} icon={QuoteIcon}>
                  {t("quotes")}
                </SectionHeading>
                <ul className="space-y-6">
                  {profile.quotes.map((quote) => (
                    <li key={quote.text}>
                      <figure className="border-l-2 border-lane-writing/50 pl-4">
                        <blockquote lang={quote.locale} className="text-lg">
                          {quote.text}
                        </blockquote>
                        <figcaption className="mt-1 text-sm text-muted-foreground">
                          {quote.url !== undefined ? (
                            <ExternalLink href={quote.url} className="hover:text-foreground">
                              — {quote.source}
                            </ExternalLink>
                          ) : (
                            `— ${quote.source}`
                          )}
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <Curiosities items={profile.curiosities} level={3} />

            <section aria-labelledby="elsewhere">
              <SectionHeading id="elsewhere" level={3} icon={AtSignIcon}>
                {t("elsewhere")}
              </SectionHeading>
              <LinkGroups links={[...profile.links, ...profile.identities]} />
            </section>
          </Chapter>
        </div>
      </div>

      <div className="mt-12">
        <SourceLink file="profile/profile.yaml" />
      </div>
    </PageTransition>
  );
}
