import { ArrowUpRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ExternalLink } from "@/components/external-link";

import type { ConfigExcerptData } from "./data";

/**
 * The "touch of declarative" inside an opened case study: a few verbatim
 * lines of the configuration that describes the system, with the file they
 * come from and a link to it. Plain text in a <pre>, so it reads, copies and
 * wraps like code on every width.
 */
export async function ConfigExcerpt({ config, id }: { config: ConfigExcerptData; id: string }) {
  const t = await getTranslations("Home.caseStudies.config");
  const titleId = `${id}-config`;

  return (
    <figure aria-labelledby={titleId} className="lambda-config max-w-3xl overflow-hidden" data-config="">
      <figcaption id={titleId} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b px-4 py-2 text-sm">
        <span>
          {t("caption")} · <code className="font-mono text-xs">{config.file}</code>
        </span>
        {config.source !== undefined && (
          <ExternalLink href={config.source} className="inline-flex min-h-11 items-center gap-1 font-medium underline underline-offset-4">
            {t("source")} <ArrowUpRightIcon aria-hidden className="size-3.5" />
          </ExternalLink>
        )}
      </figcaption>
      <pre className="overflow-x-auto px-4 py-3 text-xs leading-relaxed sm:text-sm" tabIndex={0}>
        <code>{config.code}</code>
      </pre>
    </figure>
  );
}
