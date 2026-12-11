import type { Link, LinkGroup } from "@workspace/content";
import { AwardIcon, ClapperboardIcon, CodeXmlIcon, MailIcon, ShapesIcon, UsersIcon, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { ExternalLink } from "@/components/external-link";
import { ContentLinkIcon } from "@/components/icon";

/** The order the groups are shown in, with the icon each one carries. */
const GROUPS: readonly { id: LinkGroup; icon: LucideIcon }[] = [
  { id: "code", icon: CodeXmlIcon },
  { id: "writing", icon: ClapperboardIcon },
  { id: "social", icon: UsersIcon },
  { id: "credentials", icon: AwardIcon },
  { id: "other", icon: ShapesIcon },
  { id: "contact", icon: MailIcon },
];

/**
 * Profile links grouped by why someone would follow them (code, writing,
 * social…), each as a chip with its official mark. Every link stays visible;
 * a link without a group falls under "other". Profiles carry rel="me".
 */
export async function LinkGroups({ links }: { links: readonly Link[] }) {
  const t = await getTranslations("About.groups");
  const groups = GROUPS.map((group) => ({ ...group, links: links.filter((link) => (link.group ?? "other") === group.id) })).filter(
    (group) => group.links.length > 0
  );

  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-[11rem_minmax(0,1fr)]" data-testid="link-groups">
      {groups.map(({ id, icon: Glyph, links: items }) => (
        <div key={id} className="contents">
          <dt className="flex items-center gap-2 self-start pt-2 text-sm text-muted-foreground">
            <Glyph aria-hidden className="size-4 text-primary" />
            {t(id)}
          </dt>
          <dd className="flex flex-wrap gap-2">
            {items.map((link) => (
              <ExternalLink
                key={link.url}
                href={link.url}
                me={link.kind === "profile"}
                className="group/link glass inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-sm transition-colors hover:border-primary/60 hover:text-foreground"
              >
                <ContentLinkIcon link={link} className="icon-lift" />
                {link.label}
              </ExternalLink>
            ))}
          </dd>
        </div>
      ))}
    </dl>
  );
}
