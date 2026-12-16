"use client";

import { cn } from "@workspace/ui/lib/utils";
import { useEffect, useState } from "react";

export const TAKES = ["notebook", "blueprint", "riso"] as const;
export type Take = (typeof TAKES)[number];

const isTake = (value: string | null): value is Take => value !== null && (TAKES as readonly string[]).includes(value);
const KEY = "home-take";

/**
 * Experiment only (design gen-005): lets the owner compare the three visual
 * takes on the real page. It swaps the wrapper's `data-home-take`, which is all
 * a take is (home-takes.css). `?take=blueprint` in the URL picks one for a
 * shared link. Without JavaScript the page keeps the default take and this
 * control is not rendered.
 */
export function TakeSwitch({ target, labels, title }: { target: string; labels: Record<Take, string>; title: string }) {
  const [take, setTake] = useState<Take | undefined>(undefined);

  useEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("take");
    const stored = window.localStorage.getItem(KEY);
    const initial = isTake(fromUrl) ? fromUrl : isTake(stored) ? stored : undefined;
    const element = document.getElementById(target);
    if (initial !== undefined) element?.setAttribute("data-home-take", initial);
    const current = element?.getAttribute("data-home-take") ?? null;
    // Shown from the next frame: the server rendered the default take and no switch.
    const frame = requestAnimationFrame(() => {
      setTake(isTake(current) ? current : "notebook");
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [target]);

  if (take === undefined) return null;

  return (
    <fieldset className="flex flex-wrap items-center gap-2" data-take-switch="">
      <legend className="sr-only">{title}</legend>
      <span aria-hidden className="mr-1 font-mono text-xs font-semibold tracking-widest uppercase">
        {title}
      </span>
      {TAKES.map((each) => (
        <button
          key={each}
          type="button"
          aria-pressed={take === each}
          onClick={() => {
            document.getElementById(target)?.setAttribute("data-home-take", each);
            window.localStorage.setItem(KEY, each);
            setTake(each);
          }}
          className={cn(
            "min-h-11 rounded-full border px-4 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            take === each ? "border-foreground bg-foreground text-background" : "border-border hover:border-foreground"
          )}
        >
          {labels[each]}
        </button>
      ))}
    </fieldset>
  );
}
