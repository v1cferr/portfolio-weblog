import { Bricolage_Grotesque, Fraunces } from "next/font/google";

/*
 * Display faces of the gen-005 takes (home-takes.css), self-hosted by
 * next/font. The notebook's serif is the default take, so only it is
 * preloaded; the riso grotesk loads when that take is picked. The blueprint
 * take uses the site's own Geist.
 */
export const takeSerif = Fraunces({ subsets: ["latin"], variable: "--font-take-serif", weight: "variable", display: "swap" });
export const takeGrotesk = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-take-grotesk",
  weight: "variable",
  display: "swap",
  preload: false,
});
