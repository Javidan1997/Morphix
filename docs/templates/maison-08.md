# MAISON 08 — The Shoppable House

The eighth Configuro concept is rendered from the same Online Store 2.0 theme as the other concepts. The public preview starts at `/shopify-templates/maison-08`. Its waterfront exterior begins with responsive architectural photographs, a slow camera drift, drifting clouds and an animated waterline. Day, Dusk and Night crossfade between separately lit photographs.

**Orbit in 3D** enables a full orbit and camera tilt by dragging, zoom by scrolling or pinching, and dedicated zoom and reset controls. With the scene focused, the arrow keys move the camera, plus and minus zoom, Home resets, and Escape returns to the cinematic view. Selecting a residence lights its floor. Entering it takes the camera to that floor.

Residence 08 opens the original cutaway at `#residence` and has four rooms. Loft 14 opens at `/residences/loft-14` and features an evening conversation room and dining room in walnut, red marble and bronze. Penthouse 19 opens at `/residences/penthouse-19` and features a sunlit travertine salon and loggia. These two tours use full-screen photography with product hotspots. All three residences share the original collection, product pages, bag drawer and journal.

## Preview and verify

```sh
npm ci
npm run dev
npm run templates:check-maison-08
npm run build
npm run theme:zip -- --storefront
```

The browser checks use Chromium at `/usr/bin/chromium`. Override with `CHROMIUM_PATH` or use `BASE` to point them at another preview origin. Set `EVIDENCE_DIR` to keep screenshots. The checks exercise exterior weather, the day-to-night controls, the tower-to-residence transition, WebGL, keyboard navigation, disabled-WebGL fallback, reduced motion, room links, product options, and the shared demo bag. The mobile profile uses a 390 px viewport, 4× CPU slowdown, and a 180 kB/s connection with 100 ms latency.

The public preview uses the existing tab-scoped demo cart and disables checkout. The installed theme uses Shopify's Ajax Cart API and standard checkout when Demo mode is off.

## Configure on a Shopify development store

1. Upload `dist/configuro-concepts-storefront.zip`. The storefront package includes all eight concepts and excludes the nested website media so the ZIP fits Shopify’s 50 MB upload limit.
2. Create a page with handle `maison-08` and assign the **maison-08** page template. This is the house entry at `/pages/maison-08`. On Shopify the apartment links use fragments such as `#residence`, `#room-loft-living` and `#room-penthouse-salon`.
3. Create a main collection with handle `maison-08` and room collections with handles `maison-08-living`, `maison-08-dining`, `maison-08-bedroom`, and `maison-08-terrace`. Assign the **maison-08** collection template and add the relevant products. Set each collection's title and description in Shopify.
4. Create products and assign the **maison-08** product template. Set product type to the displayed material. Use Shopify variants for finishes, color, inventory, imagery, and prices. Optional metafields are product `custom.maison_room` (single line text, one of `living`, `dining`, `bedroom`, `terrace`), product `custom.dimensions` (single line text), and variant `custom.swatch` (color).
5. Create a blog with handle `maison-08` and assign the **maison-08** blog and article templates. Add articles with an image and excerpt.
6. Open the house page in the theme editor. Pick a product for each hotspot block. The fallback handle lets the bundled hotspot layout resolve matching products before the individual blocks are assigned. Adjust the horizontal and vertical percentages relative to the full room photograph. Enable separate portrait positioning when the portrait uses different framing.

## Replace imagery or models

The tower source is in `shopify/src/maison-08/tower-architecture.js`, and the sky, water and lighting presets are in `tower-atmosphere.js`. Replace the three exterior photographs and their mobile crops in `shopify/theme/assets/`. Keep the waterline about 92% down the image so the shoreline animation stays aligned. The cutaway uses the selected lighting mood. Room photography shows the fixed campaign lighting.

The house section exposes image pickers for the cutaway, all eight room landscapes and their phone portraits. Use a 16:9 cutaway on a matching dark background, 3:2 landscapes for Residence 08, 16:9 landscapes for the new tours, and 2:3 portraits. The bundled assets for each new room have a landscape, a `-portrait.webp` and a `-thumb.webp` fallback. Move hotspots in the theme editor when the framing changes. Product and journal imagery come from the assigned Shopify records. For the public demo, replace the WebP files under `shopify/theme/assets/maison-08-*` and edit `shopify/src/maison-08/catalog.js` and `shopify/demo/maison-08.mjs`. If you add or remove public hotspots, update `page.maison-08.json` as well.

Upload a replacement GLB to Shopify Files and paste its URL into **Replacement GLB URL**. Keep the same origin and unit scale. If the room layout changes, update `anchor` coordinates in `shopify/src/maison-08/catalog.js` and the static marker positions in `maison-08-house.liquid`. Run `npm run theme:maison-08` after editing the Three.js source. This generates the lazy viewer bundle while reusing the theme's existing Three.js runtime.

The included asset uses Y-up glTF coordinates and a single Meshopt-compressed binary with embedded JPEG textures. Blender Cycles bakes direct and bounced light into a separate UV atlas. The viewer combines the atlas with the original material textures and real-time reflections. Models without a baked atlas use the viewer’s real-time lighting. The viewer loads on first interaction and restores the higher still-frame resolution when rotation or zoom ends. Keep replacement models close to the current size and keep the number of primitives low. Rebuild the included model with Blender 4.3, Python with NumPy and Pillow, and gltfpack 0.23:

```sh
curl -L https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/SheenChair/glTF-Binary/SheenChair.glb -o /tmp/maison-chair.glb
python shopify/src/maison-08/textures.py /tmp/maison-textures
blender -b --python shopify/src/maison-08/assemble-house.py -- \
  --textures /tmp/maison-textures --chair /tmp/maison-chair.glb --output /tmp/maison-house.glb
gltfpack -i /tmp/maison-house.glb -o shopify/theme/assets/maison-08-house.glb -cc
```

## Asset sources and use

| Asset | Source and use |
| --- | --- |
| Terrace model chair | Khronos glTF Sample Assets, **Sheen Chair** by Eric Chadwick for Everything, © 2020 Wayfair, LLC. Commercial use is permitted under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Included in the Blender assembly with decimated geometry and resized textures. [Source and attribution](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair) |
| Architecture, other modeled furniture, stone, wood, and textile textures | Original MAISON 08 Blender geometry and procedural texture maps created for Configuro. No third-party stock materials are bundled. |
| Tower plates, cutaway poster, landscape and portrait interiors, eight product images and the journal campaign | OpenAI ImageGen output produced for this concept using the supplied references as visual direction. Configuro may use the output commercially under the applicable [OpenAI terms](https://openai.com/policies/terms-of-use/). The concept imagery is illustrative and does not depict supplier inventory. |
| Animated exterior | Original procedural tower, cloud texture and shaders created for Configuro. |
| Viewer | Three.js and MeshoptDecoder use the MIT license. [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) · [meshoptimizer](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) |
| Fonts | Existing Configuro assets for Cormorant Garamond and Jost, both [SIL Open Font License 1.1](https://openfontlicense.org/open-font-license-official-text/). [Cormorant](https://github.com/CatharsisFonts/Cormorant) · [Jost](https://github.com/indestructible-type/Jost) |
