import { cn } from "@workspace/ui/lib/utils";
import type { LucideIcon } from "lucide-react";

/**
 * A heading's icon in a soft accent tile (ADR 0007, 2026-12-11): the same
 * Lucide stroke everywhere, sized to its heading. `md` sits beside an h2,
 * `sm` beside an h3 or a compact title. Decorative: the heading names it.
 */
export function IconChip({ icon: Glyph, size = "md", className }: { icon: LucideIcon; size?: "sm" | "md"; className?: string }) {
  return (
    <span
      aria-hidden
      data-icon-chip=""
      className={cn(
        "inline-grid shrink-0 place-items-center self-center bg-primary/10 text-primary",
        size === "md" ? "size-8 rounded-lg" : "size-7 rounded-md",
        className
      )}
    >
      <Glyph strokeWidth={1.75} className={size === "md" ? "size-[18px]" : "size-4"} />
    </span>
  );
}

/**
 * A small uppercase mono label with its icon, the style of "Now", "Numbers"
 * and the footer group titles. Pass `as` for a heading.
 */
export function IconLabel({
  icon: Glyph,
  as: Tag = "p",
  id,
  className,
  children,
}: {
  icon: LucideIcon;
  as?: "p" | "h2" | "h3" | "span";
  id?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag id={id} className={cn("flex items-center gap-2 font-mono text-xs tracking-wide text-muted-foreground uppercase", className)}>
      <Glyph aria-hidden strokeWidth={1.75} className="size-3.5 text-primary" />
      {children}
    </Tag>
  );
}
