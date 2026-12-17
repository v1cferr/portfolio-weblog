/*
 * The page background on every page (2026-12-17, the home first): the lit
 * hexagonal grid. The house honeycomb in faint Argentinian Blue lines, and one
 * soft light drifting over it that lights the lines it passes. CSS only: no
 * image file, no client code; the styles, the tokens and the motion live in
 * packages/ui globals.css ("The lit grid"). It replaces the dot grid and the
 * sage glow of 2026-11-22.
 *
 * Content above it sits on near-solid sheets (.glass, .sheet), and only the
 * floating layer (header, chat, buttons) is glass, so text that is read never
 * has the moving light right behind it.
 */
export function Backdrop() {
  return (
    <div aria-hidden data-backdrop="lit">
      <span data-lit="grid" />
      <span data-lit="light">
        <span data-lit="grid" />
      </span>
    </div>
  );
}
