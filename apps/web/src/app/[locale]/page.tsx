import { localize } from "@workspace/content";
import { Button } from "@workspace/ui/components/button";
import { ArrowRightIcon, MailIcon, MapPinIcon, SparklesIcon } from "lucide-react";
import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";

import { NixosLogo } from "@/components/nixos-logo";
import { NAV_SECTION, PageTransition } from "@/components/page-transition";
import { SocialLinks } from "@/components/social-links";
import { V1cLogo } from "@/components/v1c-logo";
import { CaseStudies } from "@/features/home/case-studies/case-studies";
import { AskButton, TrackedAnchor, TrackedLink } from "@/features/home/cta";
import { HubIndex } from "@/features/home/hub-index";
import { ProofLine } from "@/features/home/proof-line";
import { lambdaSans } from "@/features/home/lambda-font";
import { Avatar } from "@/features/profile/avatar";
import { getContent } from "@/lib/content";
import { ownerTitle } from "@/lib/current-role";
import { homeJsonLd } from "@/lib/structured-data";

import "@/features/home/home-lambda.css";

// The hub's lists read content that can change between deploys.
export const revalidate = 86400;

/**
 * The home page's title carries the handle and the aliases next to the name,
 * so a search for "v1cferr" or "V1C" matches the page itself, not only its
 * structured data. Other pages keep the short "Page · Name" template.
 */
export function generateMetadata(): Metadata {
  const profile = getContent().getProfile();
  return { title: { absolute: `${profile.name} (${[profile.handle, ...profile.aliases].join(", ")})` } };
}

/** Splits the summary at its first colon, so the claim before it can be marked by hand. */
function splitLead(text: string): [string, string] {
  const at = text.indexOf(":");
  return at === -1 ? ["", text] : [text.slice(0, at + 1), text.slice(at + 1)];
}

export default async function HomePage() {
  const locale = await getLocale();
  const [t, common] = await Promise.all([getTranslations("Home"), getTranslations("Common")]);
  const content = getContent();
  const profile = content.getProfile();
  const headline = ownerTitle(locale);
  const summary = localize(profile.summary, locale);
  const [claim, rest] = splitLead(summary.value);
  const pronouns = profile.pronouns === undefined ? undefined : localize(profile.pronouns, locale);
  const email = profile.links.find((link) => link.kind === "email")?.url;

  return (
    <PageTransition>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd(locale)) }} />
      {/*
       * Design gen-005 (an experiment): who I am and what I take to production, then three case
       * studies, result first, with their short story behind a disclosure; then the rest of the hub as
       * short labels. The look, "Geometria λ" (home-lambda.css), is chosen by data-home on the wrapper.
       */}
      <div data-home="lambda" className={lambdaSans.variable}>
        {/*
         * One photo for every width: beside the name on phones, a column of its own on wide
         * screens, so the sentence and the calls to action stay on the first screen.
         */}
        <section className="lambda-hero grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-5 gap-y-4 md:gap-x-12">
          {/* My mark is the brand: large, in the gradient of the two signature blues. */}
          <div className="flex flex-col gap-3 self-center md:flex-row md:items-center md:gap-6">
            <V1cLogo
              gradient="v1c-hero-gradient"
              className="h-12 w-auto self-start sm:h-16 md:h-28 md:self-center lg:h-32"
              data-hero-mark=""
            />
            <div className="space-y-2">
              <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm text-muted-foreground">
                <span>{profile.handle}</span>
                {pronouns !== undefined && (
                  <>
                    <span aria-hidden>·</span>
                    <span data-testid="pronouns" lang={pronouns.locale}>
                      {pronouns.value}
                    </span>
                  </>
                )}
                <span aria-hidden>·</span>
                <MapPinIcon className="size-3.5" aria-hidden />
                {profile.location}
                {/*
                 * A tool I use, not an endorsement (owner, 2026-12-16): the official NixOS logo,
                 * unmodified, as its own badge (never a lockup with my mark), on the page's grey
                 * background, never a blue one. Its CC BY 4.0 credit is in the footer.
                 */}
                <TrackedLink
                  href="/projects/dotfiles"
                  event="hero_nixos"
                  transitionTypes={NAV_SECTION}
                  className="ml-1 inline-flex min-h-8 items-center gap-1.5 rounded-full border bg-background px-2.5 font-medium text-foreground hover:border-ring"
                  data-nixos-badge=""
                >
                  <NixosLogo className="size-4" />
                  {t("runsOnNixos")}
                </TrackedLink>
              </p>
              <h1 className="font-display text-4xl leading-[1.02] tracking-tight text-balance sm:text-5xl lg:text-[3.5rem]">
                <span className="home-name">{profile.name}</span>
                <span className="mt-2 block text-lg font-medium tracking-normal text-muted-foreground sm:text-xl" lang={headline.locale}>
                  {headline.value}
                </span>
              </h1>
            </div>
          </div>
          {profile.photo !== undefined && (
            <Avatar name={profile.name} caption="victor@hub:~$ whoami" priority className="w-28 sm:w-40 md:row-span-3 md:w-48 lg:w-52" />
          )}
          <p
            className="col-span-2 max-w-3xl text-xl leading-snug text-pretty md:col-span-1 lg:text-[1.375rem]"
            lang={summary.locale}
            data-lead=""
          >
            {claim !== "" && <span className="home-lead-mark font-semibold">{claim}</span>}
            {rest}
          </p>
          <div className="col-span-2 flex flex-wrap items-center gap-3 md:col-span-1">
            <AskButton from="hero" size="lg" className="group/link h-11 rounded-full px-5 text-base">
              <SparklesIcon aria-hidden className="icon-spin size-4" />
              {t("askAi")}
            </AskButton>
            {email !== undefined && (
              <Button asChild variant="outline" size="lg" className="group/link h-11 rounded-full px-5 text-base">
                <TrackedAnchor href={email} event="cta_contact">
                  <MailIcon aria-hidden className="icon-wiggle size-4" />
                  {t("contact")}
                </TrackedAnchor>
              </Button>
            )}
            {profile.cv !== undefined && (
              <TrackedLink
                href="/cv"
                event="cta_cv"
                transitionTypes={NAV_SECTION}
                className="group/link inline-flex min-h-11 items-center gap-0.5 px-1 font-medium underline-offset-4 hover:underline"
              >
                {t("cv")} <ArrowRightIcon aria-hidden className="icon-fwd size-4" />
              </TrackedLink>
            )}
            <SocialLinks links={profile.links} label={common("links")} size="sm" tinted />
          </div>
        </section>

        <CaseStudies />
        <HubIndex email={email} cv={profile.cv} />

        <div className="mt-12 mb-16">
          <ProofLine />
        </div>
      </div>
    </PageTransition>
  );
}
