import { BotIcon } from "lucide-react";
import { localize, type ModelsInUse } from "@workspace/content";
import { Item, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@workspace/ui/components/item";
import { getLocale, getTranslations } from "next-intl/server";

import { ExternalLink } from "@/components/external-link";
import { TechnologyIcon } from "@/components/icon";
import { SectionHeading } from "@/components/page-header";
import { getContent } from "@/lib/content";

import { NowStamp } from "./now-stamp";

/**
 * "Models I'm using now" on /now (#models), from content/now/models.yaml: each
 * model links to its card, with the logos of what runs it and, when written,
 * why the owner uses it.
 */
export async function ModelsInUseSection({ models }: { models: ModelsInUse }) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations("Now")]);
  const content = getContent();
  return (
    <section aria-labelledby="models">
      <SectionHeading id="models" icon={BotIcon} info={t("modelsInfo")}>
        {t("models")}
      </SectionHeading>
      <NowStamp date={models.updatedAt} className="-mt-3 mb-4" />
      <ItemGroup aria-label={t("models")} className="gap-3">
        {models.items.map((model) => {
          const why = model.why === undefined ? undefined : localize(model.why, locale);
          const runtimes = model.runs.map((id) => content.getTechnology(id)).filter((tech) => tech !== undefined);
          return (
            <Item key={model.name} role="listitem" variant="glass" className="items-start">
              <ItemContent className="min-w-0 gap-2">
                <ItemTitle className="line-clamp-none text-base">
                  <ExternalLink href={model.url} className="break-all underline-offset-4 hover:underline">
                    {model.name}
                  </ExternalLink>
                </ItemTitle>
                {runtimes.length > 0 && (
                  <ul aria-label={t("modelRuns")} className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-muted-foreground">
                    {runtimes.map((tech) => (
                      <li key={tech.id} className="flex items-center gap-1.5">
                        <TechnologyIcon icon={tech.icon} category={tech.category} className="size-3.5" />
                        {tech.name}
                      </li>
                    ))}
                  </ul>
                )}
                {why !== undefined && (
                  <ItemDescription className="line-clamp-none text-pretty" lang={why.locale}>
                    {why.value}
                  </ItemDescription>
                )}
              </ItemContent>
            </Item>
          );
        })}
      </ItemGroup>
    </section>
  );
}
