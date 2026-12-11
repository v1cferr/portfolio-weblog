import { cn } from "@workspace/ui/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { CopyLink } from "@/components/anchor/copy-link";
import { IconChip } from "@/components/icon-chip";
import { InfoTip } from "@/components/info-tip";
import { storePath } from "@/lib/store-path";

interface PageHeaderProps {
  /** The content this page is built from, under content/ ("experiences", "profile/setup.yaml", "" for all of it). */
  source?: { path: string; name?: string };
  /** The section's icon, shown with the eyebrow. */
  icon?: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  /** Helper text behind an "i" next to the description (see InfoTip). */
  info?: ReactNode;
  children?: ReactNode;
}

/**
 * Page title block. The eyebrow names the content the page is built from as a
 * Nix store path, with a real content hash (see lib/store-path.ts): the hub is
 * a view over versioned content, and says so the way Nix would.
 */
export function PageHeader({ source, icon: Glyph, title, description, info, children }: PageHeaderProps) {
  return (
    <header className="mb-10 space-y-3 border-b pb-8 md:mb-14">
      {source !== undefined && (
        <p className="flex items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground">
          {Glyph !== undefined && (
            <span className="inline-flex size-7 items-center justify-center rounded-lg border bg-card text-foreground">
              <Glyph aria-hidden className="size-4" />
            </span>
          )}
          <StorePath path={source.path} name={source.name} />
        </p>
      )}
      <h1 className="font-display text-4xl leading-[1.05] font-semibold tracking-tight text-balance md:text-5xl">{title}</h1>
      {description !== undefined && (
        <p className="max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
          {info !== undefined && (
            <>
              {" "}
              <InfoTip className="-mt-0.5" align="start">
                {info}
              </InfoTip>
            </>
          )}
        </p>
      )}
      {children}
    </header>
  );
}

export function SectionHeading({
  children,
  id,
  action,
  info,
  icon: Glyph,
  branch,
  anchor = true,
  level = 2,
}: {
  children: ReactNode;
  /** Anchor id: the heading can be linked to (`/page#id`) and gets a copy-link button. */
  id?: string;
  action?: ReactNode;
  /** Helper text behind an "i" beside the heading (see InfoTip). */
  info?: ReactNode;
  icon?: LucideIcon;
  /** On the home page's git spine: the branch drawn to this heading (its node replaces the icon on wide screens). */
  branch?: ReactNode;
  /** False for a heading that is only a label (no copy-link button). */
  anchor?: boolean;
  /** 3 for a sub-section inside a chapter (About): an h3, one size smaller. */
  level?: 2 | 3;
}) {
  const linkable = anchor && id !== undefined;
  const Tag = level === 3 ? "h3" : "h2";
  return (
    <div className={cn("relative mb-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1", linkable && "group/anchor")}>
      {branch}
      <Tag
        id={id}
        data-anchor={linkable ? "" : undefined}
        data-section-heading=""
        className={cn("flex items-center gap-2.5 font-display font-semibold tracking-tight", level === 3 ? "text-xl" : "text-2xl")}
      >
        {Glyph !== undefined && (
          <IconChip icon={Glyph} size={level === 3 ? "sm" : "md"} className={cn(branch !== undefined && "lg:hidden")} />
        )}
        {children}
      </Tag>
      {linkable && <CopyLink id={id} nameId={id} className={cn("-ml-2 self-center", info === undefined && "mr-auto")} />}
      {info !== undefined && (
        <InfoTip className="mr-auto -ml-2 self-center" align="start">
          {info}
        </InfoTip>
      )}
      {action}
    </div>
  );
}

/** /nix/store/<hash>-<name>, with the hash shortened on screen and whole in the tooltip. */
export function StorePath({ path, name }: { path: string; name?: string | undefined }) {
  const { label, hash } = storePath(path, name);
  return (
    <span title={label} className="min-w-0 truncate">
      /nix/store/{hash.slice(0, 7)}
      <span className="text-muted-foreground/60">…</span>-{label.slice(label.indexOf(hash) + hash.length + 1)}
    </span>
  );
}
