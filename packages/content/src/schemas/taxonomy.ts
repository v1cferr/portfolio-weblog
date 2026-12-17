import { z } from "zod";

import { entityBase, IconRef, Id, LocalizedText } from "./common";

export const TechnologyCategory = z.enum([
  "language",
  "framework",
  "library",
  "database",
  "platform",
  "infrastructure",
  "tool",
  "security",
  "ai",
  "practice",
]);

export const Technology = z.strictObject({
  ...entityBase,
  name: z.string().min(1),
  category: TechnologyCategory,
  url: z.url().optional(),
  /** Official logo when one exists; without it the category's generic icon is used. */
  icon: IconRef.optional(),
});
export type Technology = z.infer<typeof Technology>;

/** A capability that is broader than one tool (e.g. "networking", "CI/CD"). */
export const Skill = z.strictObject({
  ...entityBase,
  name: LocalizedText,
  description: LocalizedText.optional(),
  technologies: z.array(Id).default([]),
});
export type Skill = z.infer<typeof Skill>;

export const Organization = z.strictObject({
  ...entityBase,
  name: z.string().min(1),
  /** A shorter name for tight places (the home's trajectory strip), when the full one is long. */
  shortName: z.string().min(1).optional(),
  kind: z.enum(["company", "university", "school", "program", "community", "government", "platform", "self-employed"]),
  url: z.url().optional(),
  /** Path under apps/web/public. */
  logo: z.string().startsWith("/").optional(),
  /** The logo for the dark theme, when the official one disappears on a dark page (a black mark). */
  logoDark: z.string().startsWith("/").optional(),
  location: z.string().optional(),
  description: LocalizedText.optional(),
  /**
   * The Portuguese article the name takes ("a FAI·UFSCar", "o Senac"), for the
   * sentences the profile chat reads ("na FAI·UFSCar", "no Senac"). Most names
   * here are feminine ("a empresa", "a universidade"), so "a" is the default.
   */
  article: z.enum(["a", "o"]).default("a"),
});
export type Organization = z.infer<typeof Organization>;
