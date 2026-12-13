# Galaxy

Galaxy is a dependency-free web component that renders a procedural Milky Way. Use it as a full-screen interactive viewer or as an animated background behind your own content.

## Run the demos

Open [index.html](index.html) directly in a modern browser. All three pages work offline. To preview through a local HTTP server, run:

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000`.

- [Standalone viewer](standalone.html) — drag to orbit around and through the disk. Use the scroll wheel or the zoom buttons to move closer, pause to hold a view, and reset to return to the opening angle. The Solar System marker gives an approximate location.
- [Background embed](background.html) — scroll through a sample page with a live galaxy behind the hero. Use Pause rotation to hold the scene. Both live demos start paused when the browser requests reduced motion.

For a presentation, start with the standalone viewer and drag vertically to show the disk edge-on and from below. Reset the camera, zoom toward the bar, then open the background example to show how the same component fits into a regular page.

The showcase also links to [Black Hole Lens](https://github.com/kkolsut/blackhole-effect#readme), a separate WebGL2 demo that lenses the Hubble Ultra Deep Field. Its README explains how to run it with a local HTTP server.

## Install

Copy [galaxy.js](galaxy.js) into your project and load it once. Give the component a positioned parent with a height or min-height. It fills that parent by default.

### Interactive viewer

```html
<script src="./galaxy.js" defer></script>
<section style="position:relative; min-height:80vh" aria-label="Milky Way model">
  <milky-way interactive marker></milky-way>
</section>
```

### Background

```html
<script src="./galaxy.js" defer></script>
<section style="position:relative; isolation:isolate; min-height:80vh">
  <milky-way aria-hidden="true" style="z-index:-1; pointer-events:none"></milky-way>
  <h1>Your page content</h1>
</section>
```

For a viewport background, give the component `position:fixed` inside an isolated page wrapper. Add a translucent overlay if your foreground text needs more contrast. For a decorative embed, use `paused` or set it according to `matchMedia('(prefers-reduced-motion: reduce)').matches`.

| Option | Behavior |
| --- | --- |
| `interactive` | Enables drag-to-orbit and wheel zoom. Set it before inserting the element. |
| `marker` | Shows the approximate Solar System position. |
| `paused` | Stops automatic rotation. Drag and zoom still work when enabled. |
| `reset()` | Restores the initial camera angle and zoom. |
| `zoomBy(factor)` | Scales zoom by a positive factor. Values above 1 zoom in and values below 1 zoom out. |

Attributes are boolean. To resume rotation, remove `paused`. Call methods after the element is registered and connected.

## Publish on GitHub Pages

Once [kkolsut/galaxy](https://github.com/kkolsut/galaxy) is available, put these files at the root of the publishing branch, including `.nojekyll`. In the repository’s **Settings → Pages**, choose **Deploy from a branch**, select the publishing branch (typically `main`) and **/ (root)**, then save. GitHub Pages will show the deployed URL when it’s ready. [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

Expected project URL: `https://kkolsut.github.io/galaxy/`.

## Model

The model is inspired by [ESA’s Gaia map](https://www.esa.int/media/gaia-s-milky-way-map-poster). The bar, four imperfect spiral arms, dust, and Solar System position are illustrative. The renderer projects roughly 120,000 procedurally generated stars through a perspective camera. Each star contributes light to adjacent pixels, so zoom changes their separation without magnifying their footprints. The disk rotates as a unit at up to 30 frames per second.

The spiral arms contain 52 mostly cool-toned emission regions with dark dust rims. A translucent layer over the projected light approximates absorption.
