"use client";

import { useEffect, useRef } from "react";

const DURATION = 700;

/**
 * A number that counts up from zero the first time it scrolls into view
 * (ADR 0007, 2026-12-11). The server renders the final value, so it is right
 * without JavaScript, for screen readers and in the first paint; only a number
 * that starts below the fold is reset to zero, off screen, before it counts.
 * Reduced motion keeps the final value still.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (element === null || value <= 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { top } = element.getBoundingClientRect();
    if (top < window.innerHeight) return; // Already on screen: never flash back to zero.
    element.textContent = "0";
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting !== true) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const progress = Math.min(1, (now - start) / DURATION);
          element.textContent = String(Math.round(value * (1 - (1 - progress) ** 3)));
          if (progress < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      element.textContent = String(value);
    };
  }, [value]);
  return (
    <span ref={ref} className={className} data-count-up={value}>
      {value}
    </span>
  );
}
