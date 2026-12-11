import {
  BriefcaseBusinessIcon,
  FolderGit2Icon,
  GitCommitVerticalIcon,
  GraduationCapIcon,
  HouseIcon,
  type LucideIcon,
  MonitorIcon,
  PenLineIcon,
  UserRoundIcon,
} from "lucide-react";

/** The gesture each nav icon plays on hover or focus (ADR 0007, animated icons). */
export type IconMotion = "icon-pop" | "icon-wiggle" | "icon-write" | "icon-spin";

/** Primary sections, in reading order. */
export const NAV_ITEMS = [
  { href: "/about", key: "about", icon: UserRoundIcon, motion: "icon-pop" },
  { href: "/career", key: "career", icon: BriefcaseBusinessIcon, motion: "icon-wiggle" },
  { href: "/projects", key: "projects", icon: FolderGit2Icon, motion: "icon-pop" },
  { href: "/timeline", key: "timeline", icon: GitCommitVerticalIcon, motion: "icon-pop" },
  { href: "/education", key: "education", icon: GraduationCapIcon, motion: "icon-wiggle" },
  { href: "/weblog", key: "weblog", icon: PenLineIcon, motion: "icon-write" },
  { href: "/setup", key: "setup", icon: MonitorIcon, motion: "icon-pop" },
] as const satisfies readonly { href: string; key: string; icon: LucideIcon; motion: IconMotion }[];

export const HOME_ITEM = { href: "/", key: "home", icon: HouseIcon, motion: "icon-pop" } as const;
