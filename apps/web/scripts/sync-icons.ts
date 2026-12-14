/**
 * Generates src/generated/icons.ts from the icon references in content/:
 *
 *   pnpm icons:sync          write the file
 *   pnpm icons:sync --check  fail if it is missing an icon or out of date (CI)
 *
 * Only the icons the content uses end up in the site. Brand logos come from
 * Simple Icons (si:, CC0), Devicon (dv:, MIT; the monochrome "plain"
 * variant) or, for brands neither has, an official SVG kept in assets/logos
 * (logo:; see its README), and render as inline SVG in currentColor; each keeps its brand
 * colour (hex) so technology badges can tint it. Lucide icons (lucide:)
 * are re-exported as components so they tree-shake.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

import { findContentRoot, loadContent } from "@workspace/content";
import * as lucide from "lucide-react";
import * as simpleIcons from "simple-icons";

import { routing } from "../src/i18n/routing";

const require = createRequire(import.meta.url);
const OUTPUT = path.join(import.meta.dirname, "..", "src", "generated", "icons.ts");
// The interface's own icons, in a file of their own: a client component that
// needs one (the header's Spotify chip) must not pull every content icon into
// the JavaScript of every page (~53 KB compressed).
const UI_OUTPUT = path.join(import.meta.dirname, "..", "src", "generated", "ui-icons.ts");
const check = process.argv.includes("--check");

const { content } = loadContent(findContentRoot());
const refs = new Set<string>();
for (const { value } of content.technologies) if (value.icon !== undefined) refs.add(value.icon);
// Icons the interface itself uses, outside content: Spotify attributes the now-playing chip.
const UI_ICONS = ["si:spotify", "si:duolingo"];
for (const icon of UI_ICONS) refs.add(icon);
const links = [
  ...(content.profile?.value.links ?? []),
  ...(content.profile?.value.identities ?? []),
  ...content.experiences.flatMap(({ value }) => value.evidence),
  ...content.projects.flatMap(({ value }) => value.links),
  ...content.education.flatMap(({ value }) => value.evidence),
];
for (const link of links) if (link.icon !== undefined) refs.add(link.icon);
// The VS Code extensions on /setup.
for (const group of content.setup?.value.vscodeExtensions?.groups ?? [])
  for (const item of group.items) if (item.icon !== undefined) refs.add(item.icon);

const errors: string[] = [];
const brands: Record<string, { title: string; hex: string; viewBox: string; body: string }> = {};
const lucideRefs: Record<string, string> = {};

const bySlug = new Map(
  Object.values(simpleIcons as Record<string, { slug: string; title: string; hex: string; path: string }>).map((icon) => [icon.slug, icon])
);
const deviconColors = new Map(
  (JSON.parse(readFileSync(require.resolve("devicon/devicon.json"), "utf8")) as { name: string; color?: string }[]).map((entry) => [
    entry.name,
    entry.color ?? "",
  ])
);
const LOGOS = path.join(import.meta.dirname, "..", "assets", "logos");
const logoMeta = JSON.parse(readFileSync(path.join(LOGOS, "logos.json"), "utf8")) as Record<string, { title: string; hex: string }>;

/** Monochrome: drop every colour, style, title and class so the icon follows currentColor. */
const monochrome = (svg: string) =>
  svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<defs>[\s\S]*?<\/defs>|<title>[\s\S]*?<\/title>/g, "")
    .replace(/\s(?:fill|stroke|style|class|id|data-name)="[^"]*"/g, "")
    .replace(/\s+/g, " ")
    .trim();

const pascal = (kebab: string) => kebab.replace(/(^|-)([a-z0-9])/g, (_match: string, _dash: string, char: string) => char.toUpperCase());

for (const ref of [...refs].sort()) {
  const [source = "", name = ""] = ref.split(":");
  if (source === "si") {
    const icon = bySlug.get(name);
    if (icon === undefined) errors.push(`${ref}: not in Simple Icons`);
    else brands[ref] = { title: icon.title, hex: `#${icon.hex}`, viewBox: "0 0 24 24", body: `<path d="${icon.path}"/>` };
  } else if (source === "dv") {
    let svg: string;
    try {
      svg = readFileSync(require.resolve(`devicon/icons/${name}/${name}-plain.svg`), "utf8");
    } catch {
      errors.push(`${ref}: Devicon has no ${name}-plain.svg`);
      continue;
    }
    const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 128 128";
    brands[ref] = { title: name, hex: deviconColors.get(name) ?? "", viewBox, body: monochrome(svg) };
  } else if (source === "logo") {
    const meta = logoMeta[name];
    let svg: string;
    try {
      svg = readFileSync(path.join(LOGOS, `${name}.svg`), "utf8");
    } catch {
      errors.push(`${ref}: no assets/logos/${name}.svg`);
      continue;
    }
    if (meta === undefined) {
      errors.push(`${ref}: no entry in assets/logos/logos.json`);
      continue;
    }
    const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
    if (viewBox === undefined) {
      errors.push(`${ref}: the SVG has no viewBox`);
      continue;
    }
    brands[ref] = { title: meta.title, hex: meta.hex, viewBox, body: monochrome(svg) };
  } else if (source === "lucide") {
    const component = `${pascal(name)}Icon`;
    if (!(component in lucide)) errors.push(`${ref}: lucide-react has no ${component}`);
    else lucideRefs[ref] = component;
  }
}

if (errors.length > 0) {
  console.error(`Unknown icons:\n${errors.map((error) => `  - ${error}`).join("\n")}`);
  process.exit(1);
}

// The locale switcher's flags: each locale's region (pt-br -> br), copied from
// circle-flags (MIT) into public/flags/. Served as files, not inlined, so no page
// carries them in its JavaScript and two copies of one SVG never share ids.
const FLAGS = path.join(import.meta.dirname, "..", "public", "flags");
const flags = new Map<string, string>();
for (const locale of routing.locales) {
  const region = locale.split("-")[1] ?? "";
  flags.set(`${region}.svg`, readFileSync(require.resolve(`circle-flags/flags/${region}.svg`), "utf8"));
}
let flagsOnDisk: string[] = [];
try {
  flagsOnDisk = readdirSync(FLAGS);
} catch {
  // first run
}
const staleFlags = flagsOnDisk.filter((file) => !flags.has(file));
const changedFlags = [...flags].filter(([file, svg]) => {
  try {
    return readFileSync(path.join(FLAGS, file), "utf8") !== svg;
  } catch {
    return true;
  }
});

const components = [...new Set(Object.values(lucideRefs))].sort();
const output = `// Generated by \`pnpm icons:sync\` from the icon references in content/. Do not edit.
import { ${components.join(", ")} } from "lucide-react";

export const brandIcons: Record<string, { title: string; hex: string; viewBox: string; body: string }> = ${JSON.stringify(brands, null, 2)};

export const lucideIcons = {
${Object.entries(lucideRefs)
  .map(([ref, component]) => `  ${JSON.stringify(ref)}: ${component},`)
  .join("\n")}
};
`;
const uiOutput = `// Generated by \`pnpm icons:sync\` from UI_ICONS in scripts/sync-icons.ts. Do not edit.
export const uiIcons: Record<string, { title: string; hex: string; viewBox: string; body: string }> = ${JSON.stringify(
  Object.fromEntries(UI_ICONS.map((ref) => [ref, brands[ref]])),
  null,
  2
)};
`;

const read = (file: string) => {
  try {
    return readFileSync(file, "utf8");
  } catch {
    return ""; // first run
  }
};
if (check) {
  if (read(OUTPUT) !== output || read(UI_OUTPUT) !== uiOutput) {
    console.error("src/generated/icons.ts or ui-icons.ts is out of date; run pnpm icons:sync");
    process.exit(1);
  }
  if (changedFlags.length > 0 || staleFlags.length > 0) {
    console.error(
      `public/flags/ is out of date (${[...changedFlags.map(([file]) => file), ...staleFlags].join(", ")}); run pnpm icons:sync`
    );
    process.exit(1);
  }
  console.warn(`Icons OK (${String(Object.keys(brands).length)} brand, ${String(components.length)} lucide, ${String(flags.size)} flags)`);
} else {
  writeFileSync(OUTPUT, output);
  writeFileSync(UI_OUTPUT, uiOutput);
  mkdirSync(FLAGS, { recursive: true });
  for (const [file, svg] of flags) writeFileSync(path.join(FLAGS, file), svg);
  for (const file of staleFlags) rmSync(path.join(FLAGS, file));
  console.warn(
    `Wrote ${path.relative(process.cwd(), OUTPUT)}: ${String(Object.keys(brands).length)} brand icons, ${String(components.length)} lucide icons; ${String(flags.size)} flags in public/flags/`
  );
}
