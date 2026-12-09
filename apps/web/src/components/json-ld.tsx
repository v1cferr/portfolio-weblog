import { getLocale, getTranslations } from "next-intl/server";

import { webPageJsonLd } from "@/lib/structured-data";

/**
 * A JSON-LD block. `<` is escaped so a title or summary containing
 * "</script>" cannot close the tag early.
 */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

/**
 * The JSON-LD of a top-level section: a WebPage (or CollectionPage, for the
 * list sections) with the same title and description as the page's metadata,
 * linked to the site and the person.
 */
export async function SectionJsonLd({
  namespace,
  path,
  type = "CollectionPage",
}: {
  namespace: "Career" | "Projects" | "Timeline" | "Education" | "Weblog" | "Setup" | "Wow" | "Decisions";
  path: string;
  type?: "WebPage" | "CollectionPage";
}) {
  const [locale, t] = await Promise.all([getLocale(), getTranslations(namespace)]);
  return <JsonLd data={webPageJsonLd(locale, { type, path, name: t("title"), description: t("description") })} />;
}
