# Milky Way

Open index.html directly in a modern browser. No build, network connection or libraries are required. Drag horizontally to turn the model and vertically to orbit freely through the disk plane and around the underside.

## Embed as a background

Copy galaxy.js to your site and include the script once.

```html
<script src="galaxy.js" defer></script>
<section style="position:relative; isolation:isolate; min-height:80vh">
  <milky-way aria-hidden="true" style="z-index:-1;pointer-events:none"></milky-way>
  <h1>Page content</h1>
</section>
```

For a viewport background use position:fixed on the element within an isolated page wrapper. Add the boolean attributes marker for a Solar System label, interactive for drag and wheel controls, or paused to stop motion. Call reset() or zoomBy(factor) on the connected element. The demo starts paused for visitors who prefer reduced motion.

## Model

Inspired by [ESA’s Gaia map](https://www.esa.int/media/gaia-s-milky-way-map-poster). The bar, four imperfect spiral traces, dust and approximate Solar System position are illustrative. No individual catalogue records are loaded. The renderer projects roughly 120,000 stars at individual depths through a perspective camera. Each star contributes light to adjacent screen pixels so zoom changes their separation without magnifying their footprints. The disk rotates as a unit at up to 30 frames per second.

The spiral arms contain 52 mostly cool-toned emission regions with dark dust rims. Absorption is approximated with a translucent layer over the projected light.
