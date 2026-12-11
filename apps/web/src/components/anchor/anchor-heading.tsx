import { cn } from "@workspace/ui/lib/utils";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IconChip } from "@/components/icon-chip";

import { CopyLink } from "./copy-link";

/**
 * A heading that can be linked to (`/page#id`): the id, the deep-link
 * highlight and the copy-link button beside it. The button sits outside the
 * heading, so the heading's accessible name stays its own text.
 */
export function AnchorHeading({
  id,
  as: Tag = "h2",
  className,
  wrapperClassName,
  icon,
  children,
}: {
  id: string;
  as?: "h2" | "h3" | "h4";
  className?: string;
  wrapperClassName?: string;
  /** A chip icon before the text (IconChip), as SectionHeading has. */
  icon?: LucideIcon;
  children: ReactNode;
}) {
  return (
    <div className={cn("group/anchor flex items-baseline gap-1", wrapperClassName)}>
      <Tag id={id} data-anchor="" data-section-heading="" className={cn(icon !== undefined && "flex items-center gap-2.5", className)}>
        {icon !== undefined && <IconChip icon={icon} size="sm" />}
        {children}
      </Tag>
      <CopyLink id={id} nameId={id} className="self-center" />
    </div>
  );
}
