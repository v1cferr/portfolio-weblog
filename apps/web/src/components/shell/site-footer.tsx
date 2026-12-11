import {
  ArrowUpIcon,
  CompassIcon,
  FolderGit2Icon,
  HammerIcon,
  MilestoneIcon,
  MonitorIcon,
  RadioIcon,
  RssIcon,
  ScrollTextIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import type { ReactNode } from "react";

import { cn } from "@workspace/ui/lib/utils";

import { GITHUB_MARK, Icon } from "@/components/icon";
import { NAV_SECTION } from "@/components/page-transition";
import { SocialLinks } from "@/components/social-links";
import { Link } from "@/i18n/navigation";
import { NixosLogo } from "@/components/nixos-logo";
import { buildInfo } from "@/lib/build-info";
import { getContent } from "@/lib/content";
import { REPOSITORY_URL } from "@/lib/site";
import { ExternalLink } from "@/components/external-link";

// At least 24px tall (WCAG 2.2, 2.5.8): these links sit in lists, not inside a sentence.
const linkClass = "group/link inline-flex min-h-6 items-center gap-2 hover:text-foreground";
/** A footer link's icon: muted until the link is hovered or focused, then it lifts (ADR 0007). */
const iconClass = "icon-lift icon-muted size-3.5";
const inlineLinkClass = "underline underline-offset-4 hover:text-foreground";

/** A titled group of footer links: its own <nav>, named by the title. */
function FooterGroup({ id, title, icon: Glyph, children }: { id: string; title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <nav aria-labelledby={id} className="space-y-2">
      <p id={id} className="flex items-center gap-2 text-xs font-medium tracking-wide text-foreground/80 uppercase">
        <Glyph aria-hidden strokeWidth={1.75} className="size-3.5 text-primary" />
        {title}
      </p>
      <ul className="space-y-1">{children}</ul>
    </nav>
  );
}

export async function SiteFooter() {
  const [t, nav, locale] = await Promise.all([getTranslations("Footer"), getTranslations("Nav"), getLocale()]);
  const profile = getContent().getProfile();
  const build = buildInfo();
  // The public contact address, from the profile's links (the same one the hero shows).
  const email = profile.links.find((link) => link.kind === "email")?.url.replace(/^mailto:/, "");
  return (
    // Room at the bottom on phones, so the Ask launcher floating in the corner never covers the last line.
    <footer className="mt-24 border-t max-sm:pb-16">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 text-sm text-muted-foreground sm:px-6 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)]">
        {/* On phones the identity takes the full row and the two short groups sit side by side below it. */}
        <div className="col-span-2 space-y-4 md:col-span-1">
          <div className="space-y-1">
            <p className="font-medium text-foreground">{profile.name}</p>
            <p>{t("builtFrom")}</p>
          </div>
          {/* One row, never wrapped: seven 32px buttons fit in 260px. */}
          <SocialLinks links={profile.links} label={t("elsewhere")} size="sm" className="flex-nowrap" />
        </div>
        <FooterGroup id="footer-follow" icon={RadioIcon} title={t("follow")}>
          <li>
            <Link className={linkClass} href="/now" transitionTypes={NAV_SECTION}>
              <CompassIcon aria-hidden className={iconClass} />
              {t("now")}
            </Link>
          </li>
          <li>
            <Link className={linkClass} href="/next" transitionTypes={NAV_SECTION}>
              <MilestoneIcon aria-hidden className={iconClass} />
              {t("next")}
            </Link>
          </li>
          <li>
            <a className={linkClass} href={`/${locale}/weblog/rss.xml`}>
              <RssIcon aria-hidden className={iconClass} />
              {t("rss")}
            </a>
          </li>
        </FooterGroup>
        <FooterGroup id="footer-behind" icon={WrenchIcon} title={t("behindTheScenes")}>
          <li>
            <Link className={linkClass} href="/weblog/how-this-site-is-built" transitionTypes={NAV_SECTION}>
              <HammerIcon aria-hidden className={iconClass} />
              {t("howBuilt")}
            </Link>
          </li>
          <li>
            <Link className={linkClass} href="/decisions" transitionTypes={NAV_SECTION}>
              <ScrollTextIcon aria-hidden className={iconClass} />
              {t("decisions")}
            </Link>
          </li>
          <li>
            <Link className={linkClass} href="/setup" transitionTypes={NAV_SECTION}>
              <MonitorIcon aria-hidden className={iconClass} />
              {nav("setup")}
            </Link>
          </li>
          <li>
            <ExternalLink className={linkClass} href={REPOSITORY_URL}>
              <Icon icon={GITHUB_MARK} fallback={FolderGit2Icon} className={iconClass} />
              {t("repository")}
            </ExternalLink>
          </li>
        </FooterGroup>
      </div>
      {/* The colophon: where this build came from, the credit the NixOS logo's licence asks for, and the takedown note. */}
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pb-8 text-xs text-muted-foreground sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="space-y-1.5 border-t border-dashed pt-5 sm:flex-1">
          {build.built !== undefined && build.commit !== undefined && build.nixpkgs !== undefined && (
            <p className="flex items-center gap-2 font-mono">
              <NixosLogo className="size-3.5 shrink-0" />
              <span>
                {t.rich("provenance", {
                  sha: build.commit.sha.slice(0, 7),
                  built: build.built.date,
                  rev: build.nixpkgs.rev.slice(0, 7),
                  ref: build.nixpkgs.ref,
                  date: build.nixpkgs.date,
                  time: (chunks) => <time dateTime={build.built?.iso}>{chunks}</time>,
                  commit: (chunks) => (
                    <ExternalLink className={inlineLinkClass} href={build.commit?.url}>
                      {chunks}
                    </ExternalLink>
                  ),
                  nixpkgs: (chunks) => (
                    <ExternalLink className={inlineLinkClass} href={build.nixpkgs?.url}>
                      {chunks}
                    </ExternalLink>
                  ),
                })}
              </span>
            </p>
          )}
          {/* Attribution the NixOS logo's licence asks for (it appears on the home page; see components/nixos-logo.tsx). */}
          <p>
            {t.rich("nixosCredit", {
              license: (chunks) => (
                <ExternalLink className={inlineLinkClass} href="https://creativecommons.org/licenses/by/4.0/">
                  {chunks}
                </ExternalLink>
              ),
              source: (chunks) => (
                <ExternalLink className={inlineLinkClass} href="https://nixos.org/branding">
                  {chunks}
                </ExternalLink>
              ),
            })}
          </p>
          {/* Third-party material (official product images on /setup, logos) can be taken down on request. */}
          {email !== undefined && (
            <p id="takedown">
              {t.rich("takedown", {
                address: email,
                email: (chunks) => (
                  <a className={inlineLinkClass} href={`mailto:${email}`}>
                    {chunks}
                  </a>
                ),
              })}
            </p>
          )}
        </div>
        {/*
          "#top" scrolls to the start of the document (HTML spec), smoothly unless the reader asks for less motion.
          It sits level with the first colophon line, above the Ask launcher floating in the bottom corner.
        */}
        <a className={cn(linkClass, "shrink-0 gap-1.5 sm:mt-4")} href="#top">
          <ArrowUpIcon aria-hidden className="icon-up size-3.5" />
          {t("backToTop")}
        </a>
      </div>
    </footer>
  );
}
