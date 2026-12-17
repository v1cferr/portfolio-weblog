import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { getContent } from "@/lib/content";
import { getDecisions } from "@/lib/decisions";
import { languageTag } from "@/lib/i18n";
import { getNow } from "@/lib/now";
import { getTattoos } from "@/lib/tattoos";
import { absoluteUrl } from "@/lib/site";

const SECTIONS = ["", "/about", "/career", "/projects", "/timeline", "/education", "/weblog", "/setup", "/wow", "/decisions", "/evals"];

/**
 * Every public page in every locale. Each locale is its own `<loc>` with the
 * full hreflang set, as Google asks, so the pt-br pages are submitted too (and
 * IndexNow, which reads the `<loc>`s, sends them). Posts and job stories list
 * only the locales they are written in.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const content = getContent();
  const everyLocale = (path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}): MetadataRoute.Sitemap => {
    const languages = Object.fromEntries(routing.locales.map((locale) => [languageTag(locale), absoluteUrl(`/${locale}${path}`)]));
    return routing.locales.map((locale) => ({ url: absoluteUrl(`/${locale}${path}`), ...extra, alternates: { languages } }));
  };

  const pages = [
    ...SECTIONS,
    ...(getTattoos() === undefined ? [] : ["/tattoos"]),
    ...(content.getProfile().cv === undefined ? [] : ["/cv"]),
    ...content.getExperiences().map((experience) => `/career/${experience.id}`),
    ...content.getProjects().map((project) => `/projects/${project.id}`),
    ...getDecisions().map((decision) => `/decisions/${decision.number}`),
  ].flatMap((path) => everyLocale(path));

  const posts = content.getPostSlugs().flatMap((slug) => {
    const post = content.getPost(slug, routing.defaultLocale);
    if (post === undefined) return [];
    const languages = Object.fromEntries(
      post.availableLocales.map((locale) => [languageTag(locale), absoluteUrl(`/${locale}/weblog/${slug}`)])
    );
    return post.availableLocales.map((locale) => ({
      url: absoluteUrl(`/${locale}/weblog/${slug}`),
      ...((post.frontmatter.updatedAt ?? post.frontmatter.publishedAt)
        ? { lastModified: post.frontmatter.updatedAt ?? post.frontmatter.publishedAt }
        : {}),
      alternates: { languages },
    }));
  });

  // The now log and the plans carry the date they show, like a post's updatedAt.
  const now = getNow();
  const latest = now.entries[0];
  const dated = [
    ...(latest !== undefined ? everyLocale("/now", { lastModified: latest.date }) : []),
    ...(now.next !== undefined ? everyLocale("/next", { lastModified: now.next.updatedAt }) : []),
  ];

  // A job story lists only the locales it is written in, like a post.
  const stories = content.getStoryIds().flatMap((id) => {
    const story = content.getStory(id, routing.defaultLocale);
    if (story === undefined) return [];
    const path = (locale: string) => absoluteUrl(`/${locale}/career/${id}/story`);
    const languages = Object.fromEntries(story.availableLocales.map((locale) => [languageTag(locale), path(locale)]));
    return story.availableLocales.map((locale) => ({
      url: path(locale),
      lastModified: story.frontmatter.updatedAt,
      alternates: { languages },
    }));
  });

  return [...pages, ...dated, ...posts, ...stories];
}
