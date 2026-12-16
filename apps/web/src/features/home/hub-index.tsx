import {
  ArrowRightIcon,
  BookOpenIcon,
  BriefcaseIcon,
  CompassIcon,
  FileTextIcon,
  FolderGit2Icon,
  type LucideIcon,
  MailIcon,
  PenLineIcon,
  ScaleIcon,
  SignpostIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";

import { IconChip } from "@/components/icon-chip";
import { NAV_SECTION } from "@/components/page-transition";

import { AskInput, TrackedAnchor, TrackedLink } from "./cta";

const linkClass =
  "hub-link group/link inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-medium transition-colors hover:border-foreground";

/**
 * Below the case studies, the rest of the hub as short labels only (owner,
 * 2026-12-16: a home scanned in seconds; the details live on the pages and in
 * the chat), and the question field that opens the chat.
 */
export async function HubIndex({ email, cv }: { email?: string | undefined; cv?: string | undefined }) {
  const [t, home] = await Promise.all([getTranslations("Home.hub"), getTranslations("Home")]);
  const pages: { key: "career" | "projects" | "weblog" | "studies" | "now" | "decisions" | "cv"; href: string; icon: LucideIcon }[] = [
    { key: "career", href: "/career", icon: BriefcaseIcon },
    { key: "projects", href: "/projects", icon: FolderGit2Icon },
    { key: "weblog", href: "/weblog", icon: PenLineIcon },
    { key: "studies", href: "/education", icon: BookOpenIcon },
    { key: "now", href: "/now", icon: CompassIcon },
    { key: "decisions", href: "/decisions", icon: ScaleIcon },
    ...(cv === undefined ? [] : [{ key: "cv" as const, href: "/cv", icon: FileTextIcon }]),
  ];

  return (
    <section aria-labelledby="hub" className="mt-16 md:mt-20">
      <h2
        id="hub"
        data-section-heading=""
        className="mb-4 flex items-center gap-2 font-mono text-xs font-semibold tracking-widest uppercase"
      >
        <IconChip icon={SignpostIcon} size="sm" className="size-6" />
        {t("title")}
      </h2>
      <ul className="hub-index flex flex-wrap gap-2">
        {pages.map((page) => (
          <li key={page.key} data-hub={page.key}>
            <TrackedLink href={page.href} event={`hub_${page.key}`} transitionTypes={NAV_SECTION} className={linkClass}>
              <page.icon aria-hidden className="size-4" />
              {t(page.key)}
              <ArrowRightIcon aria-hidden className="icon-fwd size-3.5" />
            </TrackedLink>
          </li>
        ))}
        {email !== undefined && (
          <li data-hub="contact">
            <TrackedAnchor href={email} event="cta_contact" className={linkClass}>
              <MailIcon aria-hidden className="icon-wiggle size-4" />
              {t("contact")}
            </TrackedAnchor>
          </li>
        )}
      </ul>
      <div className="mt-6 max-w-xl" data-hub="ask">
        <AskInput label={home("askLabel")} placeholder={home("askPlaceholder")} submit={home("askSubmit")} />
      </div>
    </section>
  );
}
