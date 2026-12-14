# Official logos

Logos for brands that neither Simple Icons nor Devicon has, referenced in
`content/` as `logo:<name>`. Each SVG is the project's own file, copied
unchanged from the source in [logos.json](logos.json); `pnpm icons:sync` turns
it monochrome like the others, and `hex` is the brand colour the badges use.

To add one, copy the official SVG here as `<name>.svg` and give it an entry
(title, brand colour, source) in `logos.json`. Prefer Simple Icons or Devicon
when they have the brand. A brand whose only official logo is a raster image
(Grafana Tempo, for one) keeps a Lucide icon.
