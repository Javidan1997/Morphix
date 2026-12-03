# MOTOR 01

MOTOR 01 is a standalone React, TypeScript, and Three.js configurator at `/templates/motor-01/`. The Configuro gallery lists it under **Automotive configurator**. The interactive viewport loads the same 4.60 m Tevy vehicle in the Signature Showroom, Riviera, and Night Studio.

## Explore the configurator

- **Showroom** starts with a camera move into the Signature Showroom. Drag and pinch on touch screens. On desktop, scroll to zoom and right-drag to pan. The camera also accepts arrow keys, +, −, and Home when focused.
- **Exterior** sets paint, finish, exterior carbon, spoiler, window tint, and lamp state.
- **Wheels** sets the rim design and caliper color. The close-up shows the actual wheel assembly.
- **Interior** provides driver, passenger, and dash presets. Upholstery, seat material, stitching, trim, and lighting update on the vehicle.
- **Engineering** exposes the door, bonnet, and rear-deck pivots. The separation slider moves the modeled body, glazing, cabin, underbody, wheel assemblies, and panels. The source asset supplies these layers as meshes, with limited internals below the body.
- **Summary** saves builds to local storage, copies a shareable URL, and restores the default configuration.

## Implementation

`configuration.ts` validates defaults, stored builds, and share URLs. `scene/vehicle.ts` maps actual GLB node and material names to the controls. The four rims use the source Y-spoke mesh and three original replacements. The cabin adds a digital instrument texture and interior light accents. The original GLB defines the exterior proportions and modeled cockpit detail.

The showroom uses PBR surfaces, Tevy’s material and occlusion textures, HDR environment reflections, area lights, soft contact shadows, and ACES color grading. GPU-capable renderers add a blurred planar stage reflection and restrained bloom. The renderer limits pixel budget, resizes on device rotation, and pauses outside the viewport. LOD0 has 159,952 triangles and ships at 6.7 MiB. LOD1 has 44,632 triangles and ships at 2.0 MiB. Both preserve the configuration pivots, Meshopt compression, and Basis/KTX2 textures. All devices start with LOD1. Adaptive mode upgrades to LOD0 after the first render on capable desktop hardware. Engineering offers Adaptive, Performance, and High graphics settings.

The two alternate environments load as separate code chunks. HDR lighting uses resized 1K Radiance textures, with 2K photographic panoramas for distant scenery. Foreground architecture, stage, vegetation, cliffs, boats, and animated Riviera water are WebGL objects. The gallery cover and WebGL fallback are derived from the actual configurator render.

## AR and VR

- **WebXR AR** checks immersive AR support and starts only after **Start AR with this build**. The browser supplies hit-test poses, and the app places the configured geometry at its existing metre scale. Place again to move the vehicle. Rotate, reset, and exit are available in the overlay where supported. The app consumes poses in the browser.
- **Apple Quick Look** exports a configured USDZ on demand. Tap the Quick Look link after the asset is prepared. The export approximates the dielectric glass with transparency and omits the interactive hinges, lighting effects, and environment. The generated archive was validated in the development environment.
- **Android Scene Viewer** opens the bundled Racing green stock build from a public HTTPS URL. The web configurator retains the current selections. The native viewer provides placement and viewing with its own controls.
- **WebXR VR** uses the headset pose and controller rays. Select the floor to teleport. Floating buttons change paint and upholstery, move to either seat, and exit. The desktop camera animation is suspended during the session.

**Hardware validation remains open.** Desktop and mobile Chromium cover capability gating, a rejected session, fallback interaction, and export validation. The development environment has no iPhone, ARCore phone, or VR headset for confirming native viewers or immersive sessions. Test surface tracking, placement, rotation, cockpit entry, teleport, material selection, and return to the desktop camera on the corresponding devices before promoting those modes as verified.

## Verify and build

```sh
npm run typecheck:motor-01
npm run test:motor-01
npm run dev -- --host 0.0.0.0
BASE=http://localhost:5173 npm run check:motor-01
npm run build
```

Use `CHROMIUM_PATH` for a different browser binary, and `EVIDENCE_DIR` to save browser screenshots. The production Vite entry emits `dist/templates/motor-01/index.html` through the existing Pages workflow. The autonomous configurator requires no backend.

## Asset provenance

| Asset | Source and license |
| --- | --- |
| Tevy Mid-Engine Supercar v2, LOD0 and LOD1, including automotive material maps and cockpit | Tevy, CC0 1.0. The Android stock GLB is an export derived from LOD1. [Model, source downloads, and license](https://tevy.dev/models/supercar) |
| Signature HDR and panorama | Glasshouse Sunset. Photography by Greg Zaal, processing by Jarod Guest. Poly Haven CC0. [Asset](https://polyhaven.com/a/glasshouse_sunset) |
| Riviera HDR and panorama | Victoria Sunset by Greg Zaal. Poly Haven CC0. [Asset](https://polyhaven.com/a/victoria_sunset) |
| Night Studio HDR | Studio Small 08 by Sergej Majboroda. Poly Haven CC0. [Asset](https://polyhaven.com/a/studio_small_08) |
| Environment modeling, custom wheel rims, material samples, dashboard graphics, and gallery capture | Original Configuro implementation and procedural assets. The gallery capture includes the Tevy model and the Poly Haven environment. |
| Rendering, export, and decoding | Three.js and Meshoptimizer, MIT. Basis Universal transcoder, Apache 2.0. [Three.js](https://github.com/mrdoob/three.js/blob/dev/LICENSE) · [Meshoptimizer](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) · [Basis Universal](https://github.com/BinomialLLC/basis_universal/blob/master/LICENSE) |
| Typeface and icons | Configuro’s existing Geist and Cormorant SIL OFL assets, and Phosphor MIT icons. |

The free alternatives were reviewed for licensing and published model documentation. Vinish lists commercial use under CC BY 4.0. Innerscene lists its generic mid-engine asset under CC0. Tevy’s downloaded asset combined named component pivots, an authored interior, and already-compressed LODs. MOTOR 01 uses the Tevy model throughout.

To rebuild the Android asset, start the Vite development server and run `node scripts/motor-01/export-native.mjs`. The script renders the compatible model and validates the export pipeline by generating a sample USDZ in the temporary directory. To regenerate the display panoramas, download the source HDR files as `signature.hdr` and `riviera.hdr`, then run `python scripts/motor-01/prepare-hdri.py /path/to/hdr public/motor-01-assets` with NumPy, Pillow, and FFmpeg installed.
