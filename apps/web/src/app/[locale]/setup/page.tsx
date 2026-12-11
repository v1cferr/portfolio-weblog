import { localize, type SetupPhotoKind } from "@workspace/content";
import {
  ArchiveIcon,
  CameraIcon,
  CpuIcon,
  ExternalLinkIcon,
  KeyboardIcon,
  ListTodoIcon,
  MonitorIcon,
  PackageIcon,
  type LucideIcon,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { CopyLink } from "@/components/anchor/copy-link";
import { PageTransition } from "@/components/page-transition";
import { FallbackNotice } from "@/components/fallback-notice";
import { Lightbox, LightboxTrigger } from "@/components/lightbox/lightbox";
import { type LightboxItem, photoValue } from "@/components/lightbox/photo-param";
import { PageHeader, SectionHeading } from "@/components/page-header";
import { RailTimeline } from "@/components/rail-timeline";
import { SourceLink } from "@/components/source-link";
import { SetupCopyButton } from "@/features/setup/copy-button";
import { partLightboxItems, PARTS_GALLERY } from "@/features/setup/part-gallery";
import { PartPhoto } from "@/features/setup/part-photo";
import { photoTabGallery } from "@/features/setup/photo-tab-ids";
import { PhotoTabs } from "@/features/setup/photo-tabs";
import { VscodeExtensions } from "@/features/setup/vscode-extensions";
import { getContent } from "@/lib/content";
import { formatMonthRange, formatPartialDate, newestFirst } from "@/lib/dates";
import { pageAlternates } from "@/lib/i18n";
import { pageOpenGraph } from "@/lib/metadata";
import { setupToMarkdown } from "@/lib/setup-markdown";
import { ExternalLink } from "@/components/external-link";
import { SectionJsonLd } from "@/components/json-ld";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Setup");
  return {
    title: t("title"),
    description: t("description"),
    alternates: pageAlternates(locale, "/setup"),
    openGraph: { type: "website", ...pageOpenGraph(locale, "/setup") },
  };
}

/** The icon of each parts group on this page; a group added later falls back to a box. */
const GROUP_ICONS: Partial<Record<string, LucideIcon>> = {
  components: CpuIcon,
  peripherals: KeyboardIcon,
  planned: ListTodoIcon,
  retired: ArchiveIcon,
};

export default async function SetupPage() {
  const locale = await getLocale();
  const t = await getTranslations("Setup");
  const setup = getContent().getSetup();
  if (setup === undefined) notFound();

  const firstTitle = setup.groups[0] && localize(setup.groups[0].title, locale);
  // Every part with a photo, in page order: one gallery, so the lightbox steps through them all.
  const parts = partLightboxItems(setup, locale, (label) => t("credit", { label }));
  // Newest first, as one list: the old single gallery's order, which `?photo=setup-<n>` links still count in.
  const photos = newestFirst(setup.photos, (photo) => ({ start: photo.date, end: photo.date })).map((photo) => ({
    photo,
    alt: localize(photo.alt, locale),
    caption: photo.caption && localize(photo.caption, locale),
    date: formatPartialDate(photo.date, locale),
  }));
  const photoTabs = PHOTO_KINDS.map((kind) => ({ kind, photos: photos.filter(({ photo }) => photo.kind === kind) })).filter(
    (tab) => tab.photos.length > 0
  );
  const legacyPhotos = photos.map(({ photo }) => {
    const tab = photoTabs.find(({ kind }) => kind === photo.kind);
    return photoValue(photoTabGallery(photo.kind), tab?.photos.findIndex((entry) => entry.photo === photo) ?? 0);
  });

  return (
    <PageTransition>
      <SectionJsonLd namespace="Setup" path="/setup" type="WebPage" />
      <PageHeader source={{ path: "profile/setup.yaml" }} icon={MonitorIcon} title={t("title")} description={t("description")}>
        <div className="flex flex-wrap items-center gap-4">
          <p className="font-mono text-xs text-muted-foreground">{t("updated", { date: formatPartialDate(setup.updatedAt, locale) })}</p>
          <SetupCopyButton markdown={setupToMarkdown(setup, locale, t("markdownHeading"))} label={t("copy")} done={t("copied")} />
        </div>
      </PageHeader>

      {firstTitle?.isFallback === true && <FallbackNotice requested={locale} actual={firstTitle.locale} />}

      <Lightbox id={PARTS_GALLERY} items={parts.items}>
        <div className="space-y-14">
          {setup.groups.map((group) => {
            const title = localize(group.title, locale);
            return (
              <section key={group.id} aria-labelledby={`setup-${group.id}`}>
                <SectionHeading id={`setup-${group.id}`} icon={GROUP_ICONS[group.id] ?? PackageIcon}>
                  <span lang={title.locale}>{title.value}</span>
                </SectionHeading>
                {group.items.some((item) => item.until !== undefined) ? (
                  // Retired parts are dated: a newest-first timeline, by retirement date.
                  <RailTimeline
                    lane="project"
                    nodeClassName="top-5"
                    gapClassName="space-y-3"
                    entries={newestFirst(group.items, (item) => ({ start: item.since, end: item.until })).map((item) => {
                      const role = localize(item.role, locale);
                      const note = item.note && localize(item.note, locale);
                      return {
                        key: item.id,
                        id: item.id,
                        node: item.until === undefined ? "current" : "past",
                        children: (
                          <article className="glass flex gap-3 rounded-xl border px-4 py-3">
                            <PartPhoto item={item} parts={parts} locale={locale} />
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                <span className="text-sm text-muted-foreground" lang={role.locale}>
                                  {role.value}
                                </span>
                                {item.since !== undefined && (
                                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                                    {formatMonthRange(item.since, item.until, locale, t("present"))}
                                  </span>
                                )}
                              </p>
                              <p className="flex items-start gap-1 font-medium">
                                {item.url !== undefined ? (
                                  <ExternalLink
                                    href={item.url}
                                    className="group/link inline-flex items-start gap-1.5 hover:text-lane-project"
                                  >
                                    {item.model}
                                    <ExternalLinkIcon className="icon-out mt-1 size-3 shrink-0 text-muted-foreground" aria-hidden />
                                  </ExternalLink>
                                ) : (
                                  item.model
                                )}
                                <CopyLink id={item.id} name={item.model} />
                              </p>
                              {note && (
                                <p className="max-w-3xl text-sm text-pretty text-muted-foreground" lang={note.locale}>
                                  {note.value}
                                </p>
                              )}
                            </div>
                          </article>
                        ),
                      };
                    })}
                  />
                ) : (
                  // Current parts: one card each, a single column on phones.
                  <ul className="grid gap-3 sm:grid-cols-2">
                    {group.items.map((item) => {
                      const role = localize(item.role, locale);
                      const note = item.note && localize(item.note, locale);
                      return (
                        <li
                          key={item.id}
                          id={item.id}
                          data-anchor=""
                          className="group/anchor glass flex min-w-0 gap-3 rounded-xl border px-4 py-3"
                        >
                          <PartPhoto item={item} parts={parts} locale={locale} />
                          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                            <p className="text-xs tracking-wide text-muted-foreground uppercase" lang={role.locale}>
                              {role.value}
                            </p>
                            <p className="flex items-start gap-1 font-medium">
                              {item.url !== undefined ? (
                                <ExternalLink
                                  href={item.url}
                                  className="group/link inline-flex min-w-0 items-start gap-1.5 break-words hover:text-lane-project"
                                >
                                  <span className="min-w-0">{item.model}</span>
                                  <ExternalLinkIcon className="icon-out mt-1 size-3 shrink-0 text-muted-foreground" aria-hidden />
                                </ExternalLink>
                              ) : (
                                <span className="min-w-0 break-words">{item.model}</span>
                              )}
                              <CopyLink id={item.id} name={item.model} />
                            </p>
                            {item.since !== undefined && (
                              <p className="font-mono text-xs text-muted-foreground">
                                {item.until !== undefined
                                  ? t("period", {
                                      start: formatPartialDate(item.since, locale),
                                      end: formatPartialDate(item.until, locale),
                                    })
                                  : t("since", { date: formatPartialDate(item.since, locale) })}
                              </p>
                            )}
                            {note && (
                              <p className="text-sm text-pretty text-muted-foreground" lang={note.locale}>
                                {note.value}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      </Lightbox>
      {setup.vscodeExtensions !== undefined && <VscodeExtensions extensions={setup.vscodeExtensions} />}
      {photos.length > 0 && (
        <section aria-labelledby="setup-photos" className="mt-14">
          <SectionHeading id="setup-photos" icon={CameraIcon}>
            {t("photos")}
          </SectionHeading>
          <PhotoTabs
            legacy={{ gallery: "setup", photos: legacyPhotos }}
            tabs={photoTabs.map(({ kind, photos: entries }) => ({
              value: kind,
              label: t(`photoTabs.${kind}`),
              count: entries.length,
              panel: <PhotoTimeline gallery={photoTabGallery(kind)} photos={entries} />,
            }))}
          />
        </section>
      )}

      <div className="mt-12">
        <SourceLink file="profile/setup.yaml" />
      </div>
    </PageTransition>
  );
}

/** The tabs' order: the desk first, then what ran on it. */
const PHOTO_KINDS = ["hardware", "software"] as const satisfies readonly SetupPhotoKind[];

interface TimelinePhoto {
  photo: { src: string; width: number; height: number; date: string };
  alt: { value: string; locale: string };
  caption?: { value: string; locale: string };
  date: string;
}

/** One tab's photos: a dated timeline, newest first, that is its own lightbox gallery. */
function PhotoTimeline({ gallery, photos }: { gallery: string; photos: readonly TimelinePhoto[] }) {
  const items = photos.map(({ photo, alt, caption, date }): LightboxItem => ({
    src: photo.src,
    width: photo.width,
    height: photo.height,
    alt: alt.value,
    altLang: alt.locale,
    caption: caption?.value,
    captionLang: caption?.locale,
    date: { iso: photo.date, label: date },
  }));
  return (
    <Lightbox id={gallery} items={items}>
      <RailTimeline
        lane="project"
        nodeClassName="top-5"
        gapClassName="space-y-4"
        entries={photos.map(({ photo, alt, caption, date }, index) => ({
          key: photo.src,
          node: "past",
          children: (
            <figure className="glass grid gap-4 overflow-hidden rounded-xl border p-3 sm:grid-cols-[18rem_minmax(0,1fr)] sm:p-4">
              <LightboxTrigger
                index={index}
                className="relative block aspect-[4/3] overflow-hidden rounded-lg border bg-muted"
                frameClassName="absolute inset-0"
              >
                <Image
                  src={photo.src}
                  alt={alt.value}
                  fill
                  sizes="(min-width: 640px) 384px, 100vw"
                  className="object-cover transition-transform hover:scale-[1.02]"
                />
              </LightboxTrigger>
              <figcaption className="space-y-1.5 self-center">
                <time dateTime={photo.date} className="font-mono text-xs text-muted-foreground tabular-nums">
                  {date}
                </time>
                {caption && (
                  <p className="text-pretty" lang={caption.locale}>
                    {caption.value}
                  </p>
                )}
              </figcaption>
            </figure>
          ),
        }))}
      />
    </Lightbox>
  );
}
