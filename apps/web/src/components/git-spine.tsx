import { cn } from "@workspace/ui/lib/utils";

import type { Lane } from "@/components/lane";

/*
 * What is left of the home page's git spine (gen-005 drops the main line): a
 * branch drawn to a section heading in its lane, for sections that still sit
 * on a spine. Lines draw themselves as they scroll in (CSS scroll-driven
 * animation, no JavaScript); with reduced motion they are simply drawn.
 */

const laneStroke: Record<Lane, string> = {
  career: "stroke-lane-career",
  project: "stroke-lane-project",
  study: "stroke-lane-study",
  writing: "stroke-lane-writing",
};
const laneFill: Record<Lane, string> = {
  career: "fill-lane-career",
  project: "fill-lane-project",
  study: "fill-lane-study",
  writing: "fill-lane-writing",
};

/**
 * A branch from the main line to a section heading, in the section's lane.
 * With `merge`, the branch ends in all four lane colours: the section that
 * mixes every kind of entry.
 */
export function SpineBranch({ lane, merge = false }: { lane?: Lane; merge?: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 40"
      className="pointer-events-none absolute -top-2 -left-16 hidden h-10 w-16 overflow-visible lg:block"
      fill="none"
    >
      <path
        pathLength={1}
        d={merge ? "M 12 0 C 12 16, 16 14, 20 18" : "M 12 0 C 12 18, 40 12, 52 18"}
        className={cn("draw-path", merge ? "stroke-foreground/40" : laneStroke[lane ?? "career"])}
        strokeWidth={2}
        strokeLinecap="round"
      />
      {merge ? (
        (["career", "project", "study", "writing"] as const).map((each, index) => (
          <circle key={each} cx={24 + index * 7} cy={18} r={2.5} className={laneFill[each]} />
        ))
      ) : (
        <circle cx={54} cy={18} r={4} className={laneFill[lane ?? "career"]} />
      )}
      <circle cx={12} cy={2} r={3} className="fill-foreground/40" />
    </svg>
  );
}
