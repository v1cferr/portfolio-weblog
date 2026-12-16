import { getLocale, getTranslations } from "next-intl/server";

import { type DiagramStage, pick } from "./data";

/**
 * A hand-drawn system diagram, data → model → evaluation, built from the
 * project's architecture diagram. It is HTML, not a picture: an ordered list
 * of stages, each a list of steps. Every step is a native <details>, so it
 * opens with a click, a tap, Enter or Space and needs no script; with scripts
 * off it is the same diagram. The arrows are decorative SVG (no canvas, no
 * WebGL), and their drawing stops under reduced motion (home-takes.css).
 */
export async function SystemDiagram({ stages, id }: { stages: DiagramStage[]; id: string }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Home.caseStudies.diagram")]);
  const titleId = `${id}-diagram`;

  return (
    <figure aria-labelledby={titleId} className="case-diagram mt-8" data-diagram="">
      <figcaption id={titleId} className="mb-4 font-mono text-sm text-muted-foreground">
        {t("caption")}
      </figcaption>
      <ol className="grid gap-10 md:grid-cols-3 md:gap-12">
        {stages.map((stage, index) => (
          <li key={stage.id} data-stage={stage.id} className="case-diagram-stage relative">
            <p className="mb-3 font-mono text-xs font-semibold tracking-widest uppercase">
              <span aria-hidden className="mr-1.5">
                {String(index + 1).padStart(2, "0")}
              </span>
              {t(`stages.${stage.id}`)}
            </p>
            <ul className="space-y-3">
              {stage.nodes.map((node) => {
                const label = pick(node.label, locale);
                const detail = pick(node.detail, locale);
                return (
                  <li key={node.id}>
                    <details className="case-diagram-node group/node" data-node={node.id}>
                      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 py-2 font-medium">
                        <span lang={label.locale}>{label.value}</span>
                        <span aria-hidden className="case-diagram-toggle font-mono text-lg leading-none">
                          +
                        </span>
                      </summary>
                      <p className="px-4 pb-3 text-sm text-pretty" lang={detail.locale}>
                        {detail.value}
                      </p>
                    </details>
                  </li>
                );
              })}
            </ul>
            {index < stages.length - 1 && <Arrow />}
          </li>
        ))}
      </ol>
    </figure>
  );
}

/** A wobbly hand-drawn arrow to the next stage: right on wide screens, down on phones. */
function Arrow() {
  return (
    <svg aria-hidden viewBox="0 0 48 24" fill="none" className="case-diagram-arrow">
      <path pathLength={1} d="M2 13 C 12 9, 22 15, 32 11 S 41 12, 44 12" className="case-diagram-stroke" />
      <path pathLength={1} d="M36 5 C 39 8, 42 10, 45 12 C 42 14, 39 17, 37 20" className="case-diagram-stroke" />
    </svg>
  );
}
