import { robotsTxt } from "@/lib/robots";
import { absoluteUrl } from "@/lib/site";

// A route handler, not app/robots.ts: Next.js's robots metadata cannot write the Content-Signal line.
export const dynamic = "force-static";

export function GET() {
  const production = process.env.VERCEL_ENV === undefined || process.env.VERCEL_ENV === "production";
  return new Response(robotsTxt({ production, sitemap: absoluteUrl("/sitemap.xml") }), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
