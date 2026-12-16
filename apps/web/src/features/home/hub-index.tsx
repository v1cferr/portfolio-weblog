import { ArrowRightIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { NAV_SECTION } from "@/components/page-transition";
import { Link } from "@/i18n/navigation";
import { getContent } from "@/lib/content";

import { AskButton, AskInput, TrackedAnchor, TrackedLink } from "./cta";

const rowLink = "group/link inline-flex min-h-11 items-center gap-1 font-medium underline decoration-1 underline-offset-4 sm:min-h-0";

/**
 * Below the case studies, the long-term hub as one compact index: a row per
 * place (career, projects, studies, weblog, now, decisions, the chat, the CV,
 * contact), each a label, one line and its links. It replaces the grids of
 * same-shaped cards.
 */
export async function HubIndex({ email, cv }: { email?: string | undefined; cv?: string | undefined }) {
  const [locale, t, home] = await Promise.all([getLocale(), getTranslations("Home.hub"), getTranslations("Home")]);
  const content = getContent();
  const posts = content.getPosts(locale).slice(0, 3);
  const projectCount = content.getProjects().length;

  const rows: { key: string; label: string; body: ReactNode }[] = [
    {
      key: "career",
      label: t("career.label"),
      body: (
        <>
          <span>{t("career.line")}</span>
          <TrackedLink href="/career" event="hub_career" transitionTypes={NAV_SECTION} className={rowLink}>
            {t("career.link")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
          </TrackedLink>
        </>
      ),
    },
    {
      key: "projects",
      label: t("projects.label"),
      body: (
        <>
          <span>{t("projects.line")}</span>
          <TrackedLink href="/projects" event="hub_projects" transitionTypes={NAV_SECTION} className={rowLink}>
            {t("projects.link", { count: projectCount })} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
          </TrackedLink>
        </>
      ),
    },
    {
      key: "weblog",
      label: t("weblog.label"),
      body: (
        <>
          <ul className="w-full space-y-1" aria-label={home("latest")}>
            {posts.map((post) => (
              <li key={post.slug}>
                <Link
                  href={`/weblog/${post.slug}`}
                  className="inline-flex min-h-11 items-center underline-offset-4 hover:underline sm:min-h-0"
                >
                  {post.frontmatter.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/weblog" transitionTypes={NAV_SECTION} className={rowLink}>
            {t("seeAll")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
          </Link>
        </>
      ),
    },
    {
      key: "studies",
      label: t("studies.label"),
      body: (
        <>
          <span>{t("studies.line")}</span>
          <TrackedLink href="/education" event="hub_studies" transitionTypes={NAV_SECTION} className={rowLink}>
            {t("studies.link")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
          </TrackedLink>
        </>
      ),
    },
    {
      key: "decisions",
      label: t("decisions.label"),
      body: (
        <>
          <span>{t("decisions.line")}</span>
          <Link href="/decisions" transitionTypes={NAV_SECTION} className={rowLink}>
            {t("decisions.link")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
          </Link>
          <Link href="/weblog/how-this-site-is-built" className={rowLink}>
            {t("decisions.howBuilt")}
          </Link>
        </>
      ),
    },
    {
      key: "ask",
      label: t("ask.label"),
      body: (
        <div className="w-full space-y-3">
          <span className="block">{t("ask.line")}</span>
          <AskInput label={home("askLabel")} placeholder={home("askPlaceholder")} submit={home("askSubmit")} />
        </div>
      ),
    },
    {
      key: "contact",
      label: t("contact.label"),
      body: (
        <>
          {email !== undefined && (
            <TrackedAnchor href={email} event="cta_contact" className={rowLink}>
              {t("contact.email")}
            </TrackedAnchor>
          )}
          {cv !== undefined && (
            <TrackedLink href="/cv" event="cta_cv" transitionTypes={NAV_SECTION} className={rowLink}>
              {t("contact.cv")}
            </TrackedLink>
          )}
          <AskButton from="start_here" variant="outline" className="min-h-11 rounded-full px-4">
            {t("contact.ask")}
          </AskButton>
        </>
      ),
    },
  ];

  return (
    <section aria-labelledby="hub" className="mt-24 md:mt-32">
      <h2 id="hub" className="mb-6 font-display text-3xl font-semibold tracking-tight md:text-4xl">
        {t("title")}
      </h2>
      <dl className="hub-index">
        {rows.map((row) => (
          <div key={row.key} data-hub={row.key} className="hub-row grid gap-x-8 gap-y-2 py-4 md:grid-cols-[11rem_1fr]">
            <dt className="font-mono text-xs font-semibold tracking-widest uppercase md:pt-1">{row.label}</dt>
            <dd className="flex flex-wrap items-center gap-x-5 gap-y-1">{row.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
