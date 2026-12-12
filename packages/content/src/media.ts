import { existsSync } from "node:fs";
import path from "node:path";

import type { ContentIssue } from "./loaders/errors";
import type { RawContent } from "./loaders/load";
import { VSCODE_ICON_SIZE, vscodeExtensionIcon } from "./schemas/setup";

export interface MediaReference {
  src: string;
  width: number;
  height: number;
  file: string;
}

/** Every image referenced by content, with the file that references it. */
export function collectMedia(content: RawContent): MediaReference[] {
  const sources = [...content.experiences, ...content.projects, ...content.education];
  const media = sources.flatMap(({ value, file }) => value.media.map(({ src, width, height }) => ({ src, width, height, file })));
  const photos = content.projects.flatMap(({ value, file }) =>
    value.collaborators.flatMap(({ photo }) =>
      photo === undefined ? [] : [{ src: photo.src, width: photo.width, height: photo.height, file }]
    )
  );
  media.push(...photos);
  const setup = content.setup;
  if (setup === undefined) return media;
  const parts = setup.value.groups.flatMap((group) => group.items.flatMap((item) => (item.media === undefined ? [] : [item.media])));
  const icons = (setup.value.vscodeExtensions?.groups ?? []).flatMap((group) =>
    group.items.flatMap((item) =>
      item.marketplaceIcon === true ? [{ src: vscodeExtensionIcon(item.id), width: VSCODE_ICON_SIZE, height: VSCODE_ICON_SIZE }] : []
    )
  );
  return [
    ...media,
    ...[...setup.value.photos, ...parts, ...icons].map(({ src, width, height }) => ({ src, width, height, file: setup.file })),
  ];
}

/**
 * Checks that each referenced image exists under `publicDir`, has the size
 * the content states, and carries no metadata. EXIF can hold GPS coordinates and device details; v1 published
 * geotagged photos, so this is enforced rather than left to habit.
 * `readMetadata` is injected so the content package does not depend on an
 * image library at runtime.
 */
export async function checkMedia(
  content: RawContent,
  publicDir: string,
  readMetadata: (file: string) => Promise<{ width?: number; height?: number; exif?: unknown; xmp?: unknown; iptc?: unknown }>,
  /** Images of content loaded outside the registry (the tattoos and WoW pages). */
  extra: readonly MediaReference[] = []
): Promise<ContentIssue[]> {
  const issues: ContentIssue[] = [];
  for (const { src, width, height, file } of [...collectMedia(content), ...extra]) {
    const absolute = path.join(publicDir, src);
    if (!existsSync(absolute)) {
      issues.push({ file, message: `media "${src}" does not exist under apps/web/public` });
      continue;
    }
    const metadata = await readMetadata(absolute);
    if (metadata.exif !== undefined || metadata.xmp !== undefined || metadata.iptc !== undefined) {
      issues.push({ file, message: `media "${src}" still has EXIF/XMP/IPTC metadata; run pnpm media:add to strip it` });
    }
    if (metadata.width !== width || metadata.height !== height) {
      issues.push({
        file,
        message: `media "${src}" is ${String(metadata.width)}x${String(metadata.height)}, but the content says ${String(width)}x${String(height)}`,
      });
    }
  }
  // Recommenders' photos are cropped to a circle, so only their presence and metadata are checked.
  for (const { value, file } of content.recommendations) {
    if (value.photo === undefined) continue;
    const absolute = path.join(publicDir, value.photo);
    if (!existsSync(absolute)) {
      issues.push({ file, message: `photo "${value.photo}" does not exist under apps/web/public` });
      continue;
    }
    const metadata = await readMetadata(absolute);
    if (metadata.exif !== undefined || metadata.xmp !== undefined || metadata.iptc !== undefined) {
      issues.push({ file, message: `photo "${value.photo}" still has EXIF/XMP/IPTC metadata; strip it before committing` });
    }
  }
  const cv = content.profile?.value.cv;
  if (cv !== undefined && !existsSync(path.join(publicDir, cv))) {
    issues.push({ file: content.profile?.file ?? "profile/profile.yaml", message: `cv "${cv}" does not exist under apps/web/public` });
  }
  return issues;
}
