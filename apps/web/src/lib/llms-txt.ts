import { localize } from "@workspace/content";

import { HOME_CASE_STUDIES } from "@/features/home/case-studies/data";

import { getContent } from "./content";
import { absoluteUrl } from "./site";

/**
 * /llms.txt (llmstxt.org): a short Markdown map of the site for agents and
 * readers, built from the content so it never states anything the pages do
 * not. English pages, since the format has no locale; the Portuguese ones
 * are the same paths under /pt-br. It is not a ranking signal (docs/guides/seo.md).
 */
export function llmsTxt(): string {
  const content = getContent();
  const profile = content.getProfile();
  const locale = "en-us";
  const page = (path: string) => absoluteUrl(`/${locale}${path}`);
  const summary = localize(profile.summary, locale).value;

  const studies = HOME_CASE_STUDIES.flatMap((study) => {
    const project = content.getProject(study.project);
    if (project === undefined) return [];
    const line = localize(project.hook ?? project.summary, locale).value;
    const proof = project.proof === undefined ? "" : ` (${localize(project.proof, locale).value})`;
    return [`- [${project.title}](${page(`/projects/${project.id}`)}): ${line}${proof}`];
  });

  return [
    `# ${profile.name}`,
    "",
    `> ${summary}`,
    "",
    `The personal hub of ${profile.name} (${profile.handle}), ${profile.location}: career, projects, studies and an engineering weblog, in English (/en-us) and Portuguese (/pt-br). Every page states only what its content files say.`,
    "",
    "## Main pages",
    "",
    `- [Home](${page("")}): who I am, three case studies and the rest of the hub`,
    `- [About](${page("/about")}): my path, languages and recommendations`,
    `- [Career](${page("/career")}): every job, newest first`,
    `- [Projects](${page("/projects")}): personal, professional and study projects`,
    `- [Evals](${page("/evals")}): how my AI systems are evaluated, and what is not measured yet`,
    `- [Studies](${page("/education")}): degrees, courses and certificates`,
    `- [Weblog](${page("/weblog")}): engineering writing ([RSS](${page("/weblog/rss.xml")}))`,
    `- [Now](${page("/now")}): what I am doing these days`,
    `- [CV](${page("/cv")}): the résumé`,
    "",
    "## Case studies",
    "",
    ...studies,
    "",
    "## Optional",
    "",
    `- [Decisions](${page("/decisions")}): the architecture decision records of this site`,
    `- [Timeline](${page("/timeline")}): everything above on one line`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  ].join("\n");
}
