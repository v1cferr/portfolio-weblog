import { Alert, AlertDescription } from "@workspace/ui/components/alert";
import { Avatar, AvatarImage } from "@workspace/ui/components/avatar";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb";
import { Button } from "@workspace/ui/components/button";
import { localize, localizeList } from "@workspace/content";
import {
  ArrowRightIcon,
  Building2Icon,
  CalendarCheckIcon,
  CalendarPlusIcon,
  CodeXmlIcon,
  FolderGit2Icon,
  GitBranchPlusIcon,
  GitCommitHorizontalIcon,
  InfoIcon,
  LayersIcon,
  LightbulbIcon,
  ScrollTextIcon,
  TargetIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { NAV_BACK, PageTransition } from "@/components/page-transition";
import { DateRange, PartialDate } from "@/components/date-range";
import { FallbackNotice } from "@/components/fallback-notice";
import { ContentLinkIcon, GITHUB_MARK, Icon } from "@/components/icon";
import { MediaGallery } from "@/components/media-gallery";
import { PeopleText } from "@/components/people-text";
import { Morph } from "@/components/morph";
import { RelatedContent } from "@/components/related-content";
import { SourceLink } from "@/components/source-link";
import { SourceList } from "@/components/source-list";
import { TechList } from "@/components/tech-list";
import { AdrLink, CaseStudyDeepDive, CaseStudySummary } from "@/features/projects/case-study";
import { ProjectStateBadge, StaleBadge } from "@/features/projects/project-state-badge";
import { staleSince } from "@/features/projects/staleness";
import { RepoLanguagesSection } from "@/features/projects/repo-languages";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";
import { describeEntity } from "@/lib/entities";
import { formatPartialDate } from "@/lib/dates";
import { getRepoIndex, getRepoLanguages, githubNow } from "@/lib/github";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph } from "@/lib/metadata";
import { ExternalLink } from "@/components/external-link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbJsonLd } from "@/lib/structured-data";
import { IconChip } from "@/components/icon-chip";

/** This site's own project: its case study links the "how this site is built" post. */
const SITE_PROJECT = "portfolio-weblog";

// Same period as GITHUB_REVALIDATE_SECONDS; Next requires a literal here.
export const revalidate = 86400;
export const dynamicParams = false;

export function generateStaticParams() {
  return getContent()
    .getProjects()
    .map((project) => ({ id: project.id }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/projects/[id]">): Promise<Metadata> {
  const { id } = await params;
  const locale = await getLocale();
  const project = getContent().getProject(id);
  if (project === undefined) return {};
  return {
    title: project.title,
    description: localize(project.summary, locale).value,
    alternates: pageAlternates(locale, `/projects/${id}`),
    // The card comes from opengraph-image.tsx in this segment.
    openGraph: { type: "website", ...pageOpenGraph(locale, `/projects/${id}`) },
  };
}

function Fact({ label, icon: Glyph, children }: { label: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className="flex shrink-0 items-center gap-1.5 self-center text-sm text-muted-foreground">
        <Glyph aria-hidden strokeWidth={1.75} className="size-3.5 text-primary" />
        {label}
      </dt>
      <dd className="text-right text-sm">{children}</dd>
    </div>
  );
}

export default async function ProjectPage({ params }: PageProps<"/[locale]/projects/[id]">) {
  const { id } = await params;
  const locale = await getLocale();
  const [t, common, nav, caseStudyT] = await Promise.all([
    getTranslations("Projects"),
    getTranslations("Common"),
    getTranslations("Nav"),
    getTranslations("CaseStudy"),
  ]);
  const content = getContent();
  const project = content.getProject(id);
  if (project === undefined) notFound();

  const summary = localize(project.summary, locale);
  const problem = project.problem && localize(project.problem, locale);
  const description = project.description && localize(project.description, locale);
  const learnings = localizeList(project.learnings, locale);
  const caseStudy = project.caseStudy;
  // The jobs this project was made in, declared on either side.
  const builtAt = [...new Set(content.getRelatedContent(id).flatMap((ref) => (ref.type === "experience" ? [ref.id] : [])))].flatMap(
    (jobId) => {
      const job = describeEntity(jobId, locale);
      return job?.href === undefined ? [] : [{ id: jobId, title: [job.subtitle, job.title].filter(Boolean).join(" · "), href: job.href }];
    }
  );
  const caseProblem = caseStudy && localize(caseStudy.problem, locale);
  const fallback = [summary, problem, description, learnings, caseProblem].find((text) => text?.isFallback === true);

  // GitHub is enrichment only. A repository is linked only if GitHub lists it
  // as public right now; if GitHub is unreachable, the page says so.
  const index = project.repository !== undefined ? await getRepoIndex() : undefined;
  const repo = index?.ok === true && project.repository !== undefined ? index.get(project.repository) : undefined;
  // Live from GitHub too; a private, missing or empty repository simply has no block.
  const languages = repo !== undefined ? await getRepoLanguages(repo.full_name) : undefined;
  const stale = staleSince(project.state, repo?.pushed_at, githubNow());

  // With a case study, its TL;DR card carries the dates, the stack and the
  // links, so the side column keeps only what GitHub adds.
  const start = project.startedAt ?? repo?.created_at.slice(0, 10);
  const links = (className: string) => (
    <div className={className}>
      {repo !== undefined && (
        <Button asChild variant="outline" className="group/link justify-start">
          <ExternalLink href={repo.html_url}>
            {/* GitHub's mark, monochrome and unaltered: only its position and grey-to-foreground colour change. */}
            <Icon icon={GITHUB_MARK} fallback={FolderGit2Icon} className="icon-lift icon-muted" /> {t("repository")}
          </ExternalLink>
        </Button>
      )}
      {caseStudy?.adrs !== undefined && (
        <Button asChild variant="outline" className="justify-start">
          <AdrLink href={caseStudy.adrs} externalIcon={false}>
            <ScrollTextIcon /> {t("adrs")}
          </AdrLink>
        </Button>
      )}
      {project.links.map((link) => (
        <Button key={link.url} asChild variant="ghost" className="group/link justify-start">
          <ExternalLink href={link.url}>
            <ContentLinkIcon link={link} className="icon-lift" /> {link.label}
          </ExternalLink>
        </Button>
      ))}
    </div>
  );

  return (
    <PageTransition as="article">
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: nav("projects"), path: "/projects" },
          { name: project.title, path: `/projects/${project.id}` },
        ])}
      />
      <Breadcrumb className="mb-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link href="/projects" transitionTypes={NAV_BACK}>
                {nav("projects")}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{project.title}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="max-w-3xl">
          <header className="mb-10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <ProjectStateBadge state={project.state} label={t(`state.${project.state}`)} />
              {stale !== undefined && <StaleBadge label={t("stale", { date: formatPartialDate(stale, locale) })} />}
              <span className="font-mono text-xs text-muted-foreground">{t(`category.${project.category}`)}</span>
            </div>
            <Morph kind="project" id={project.id}>
              <h1 className="w-fit font-display text-4xl font-semibold tracking-tight md:text-5xl">{project.title}</h1>
            </Morph>
            <p className="text-xl text-pretty" lang={summary.locale}>
              <PeopleText text={summary.value} people={project.collaborators} />
            </p>
            <SourceLink file={content.getSourceFile(id)} />
          </header>

          {fallback !== undefined && <FallbackNotice requested={locale} actual={fallback.locale} />}

          {caseStudy !== undefined && (
            <div className="mb-10">
              <CaseStudySummary
                caseStudy={caseStudy}
                locale={locale}
                dates={
                  start !== undefined ? (
                    <span className="inline-flex flex-wrap items-baseline gap-x-2">
                      <DateRange start={start} end={project.endedAt} />
                      {project.startedAt === undefined && (
                        <span className="text-xs text-muted-foreground">({t("repositoryCreated").toLowerCase()})</span>
                      )}
                    </span>
                  ) : undefined
                }
                stack={project.technologies.length > 0 ? <TechList ids={project.technologies} label={common("technologies")} /> : undefined}
                links={links("flex flex-wrap gap-2")}
              />
            </div>
          )}

          <div className="mb-10">
            <MediaGallery id={project.id} media={project.media} />
          </div>

          {caseStudy !== undefined ? (
            <div className="space-y-10">
              {description && (
                <p className="text-lg leading-relaxed" lang={description.locale}>
                  <PeopleText text={description.value} people={project.collaborators} />
                </p>
              )}
              <CaseStudyDeepDive
                caseStudy={caseStudy}
                locale={locale}
                howBuiltMore={
                  project.id === SITE_PROJECT ? (
                    <Link
                      href="/weblog/how-this-site-is-built"
                      className="group/link inline-flex min-h-11 items-center gap-1.5 font-medium underline-offset-4 hover:underline"
                    >
                      {caseStudyT("howBuiltPost")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
                    </Link>
                  ) : undefined
                }
              />
              <SourceList sources={project.sources} />
            </div>
          ) : (
            <div className="space-y-10">
              {problem && (
                <section className="space-y-3">
                  <h2 className="flex items-center gap-2.5 text-xl font-semibold">
                    <IconChip icon={TargetIcon} size="sm" />
                    {t("problem")}
                  </h2>
                  <p lang={problem.locale}>
                    <PeopleText text={problem.value} people={project.collaborators} />
                  </p>
                </section>
              )}
              {description && (
                <p className="text-lg leading-relaxed" lang={description.locale}>
                  <PeopleText text={description.value} people={project.collaborators} />
                </p>
              )}
              {learnings && (
                <section className="space-y-3">
                  <h2 className="flex items-center gap-2.5 text-xl font-semibold">
                    <IconChip icon={LightbulbIcon} size="sm" />
                    {t("learnings")}
                  </h2>
                  <ul className="list-disc space-y-1.5 pl-5 marker:text-lane-project" lang={learnings.locale}>
                    {learnings.value.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              )}
              {project.technologies.length > 0 && (
                <section className="space-y-3">
                  <h2 className="flex items-center gap-2.5 text-xl font-semibold">
                    <IconChip icon={LayersIcon} size="sm" />
                    {common("technologies")}
                  </h2>
                  <TechList ids={project.technologies} label={common("technologies")} />
                </section>
              )}
              <SourceList sources={project.sources} />
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <dl className="divide-y border-y">
            {builtAt.length > 0 && (
              <Fact label={t("builtAt")} icon={Building2Icon}>
                <span className="inline-flex flex-col items-end gap-0.5">
                  {builtAt.map((job) => (
                    <Link key={job.id} href={job.href} className="underline underline-offset-4 hover:text-lane-career">
                      {job.title}
                    </Link>
                  ))}
                </span>
              </Fact>
            )}
            {caseStudy === undefined && project.startedAt !== undefined && (
              <Fact label={t("started")} icon={CalendarPlusIcon}>
                <PartialDate date={project.startedAt} />
              </Fact>
            )}
            {caseStudy === undefined && project.endedAt !== undefined && (
              <Fact label={t("ended")} icon={CalendarCheckIcon}>
                <PartialDate date={project.endedAt} />
              </Fact>
            )}
            {repo !== undefined && (
              <>
                {repo.language !== null && languages === undefined && (
                  <Fact label={t("language")} icon={CodeXmlIcon}>
                    {repo.language}
                  </Fact>
                )}
                <Fact label={t("repositoryCreated")} icon={GitBranchPlusIcon}>
                  <PartialDate date={repo.created_at.slice(0, 10)} />
                </Fact>
                {repo.pushed_at !== null && (
                  <Fact label={t("lastPush")} icon={GitCommitHorizontalIcon}>
                    <PartialDate date={repo.pushed_at.slice(0, 10)} />
                  </Fact>
                )}
              </>
            )}
            {project.collaborators.length > 0 && (
              <Fact label={t("collaborators")} icon={UsersIcon}>
                <ul className="flex flex-col items-end gap-2">
                  {project.collaborators.map((person) => (
                    <li key={person.name} className="flex items-center gap-2">
                      <span className="flex flex-col items-end">
                        {person.url === undefined ? (
                          person.name
                        ) : (
                          <a href={person.url} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
                            {person.name}
                          </a>
                        )}
                        {person.role !== undefined && (
                          <span className="text-xs text-muted-foreground">{localize(person.role, locale).value}</span>
                        )}
                      </span>
                      {person.photo !== undefined && (
                        <Avatar>
                          <AvatarImage src={person.photo.src} alt="" />
                        </Avatar>
                      )}
                    </li>
                  ))}
                </ul>
              </Fact>
            )}
          </dl>

          {languages !== undefined && <RepoLanguagesSection data={languages} />}

          {index?.ok === false && (
            <Alert>
              <InfoIcon />
              <AlertDescription>{t("githubUnavailable")}</AlertDescription>
            </Alert>
          )}

          {caseStudy === undefined && links("flex flex-col gap-2")}
        </aside>
      </div>

      <RelatedContent id={id} />
    </PageTransition>
  );
}
