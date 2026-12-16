import { Jost } from "next/font/google";

/*
 * The home's geometric sans (design gen-005, "Geometria λ"), self-hosted by
 * next/font. Jost, not Route 159, so the page reads as mine and not as
 * nixos.org; its pointed apexes echo the lambda's 60° angles. The site's mono
 * stays for numbers and code only.
 */
export const lambdaSans = Jost({ subsets: ["latin"], variable: "--font-lambda", weight: "variable", display: "swap" });
