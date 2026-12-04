# MOTOR 01 · GR Supra A90

MOTOR 01 is the independent Toyota GR Supra configurator at `/templates/motor-01/`. The Configuro gallery lists it as an automotive configurator. The same Supra appears in the Night Studio, Signature Showroom, and Riviera.

## Controls

- **Showroom** opens in Night Studio with Ignition red paint and factory wheels. Drag to orbit, use the scroll wheel or pinch to zoom, and right-drag to pan. The viewer also supports arrow keys, plus, minus, and Home.
- **Exterior** controls body paint, metallic, gloss, pearlescent, satin, and matte finishes, carbon accents, and rear aero. Select a factory hatch, carbon ducktail, or GT wing. Privacy glass applies an adjustable shade to the side and rear windows.
- **Wheels** has four wheel profiles, four rim finishes, caliper colors, and a close-up camera. Ride height runs from −30 to +10 mm in 5 mm steps. Front and rear wheel position can move independently outwards by up to 12 mm. These controls show the visual fitment.
- **Cockpit** provides driver, passenger, and dashboard views. Choose leather or suede inserts, contrast insert color, steering grip, cabin trim, ambient light color and intensity, and road or track display graphics.
- **Engineering** opens the doors, hood, and hatch and separates the modeled body, cabin, powertrain, and wheels. Hinge locations were set for this asset. Its rear lip is part of the hatch, and it has no separate stitching surfaces.
- **Summary** saves to local storage, creates a shareable URL, and resets to the Supra defaults. Compatible choices from existing MOTOR 01 builds still load. Legacy spoiler and stitching fields are ignored.

## Model and rendering

The web viewer uses two Meshopt-compressed GLBs with embedded WebP texture maps. The initial 2.7 MiB model contains 277,569 triangles. The higher-detail 3.7 MiB model contains 463,159 triangles. Adaptive mode loads high detail on capable desktop devices after drawing the initial model. Both keep the named mesh and material groups used by the configurator.

The camera uses actual Supra cockpit and wheel locations. The three stages use PBR materials, HDR lighting, soft contact shadows, and ACES tone mapping. Night Studio uses separate key and rim lighting. The cabin materials preserve the source leather and suede grain, and metallic or pearlescent paint adds a generated micro-normal map. Compatible renderers add planar stage reflections and restrained bloom. Phone viewports use a compact scrollable configuration panel with an expandable vehicle viewport. The WebGL fallback uses captures of the Supra.

The loading gauge reports vehicle download progress when the transfer provides a total. It also identifies saved or shared build restoration, environment changes, explicit quality changes, and native AR export. Cached paint and trim changes apply directly. Reduced-motion settings pause the gauge animation and shorten the scene transitions.

## AR and VR

- WebXR AR checks device support and requests the camera only when the user starts AR. Hit-test poses drive placement at model scale.
- Apple Quick Look exports the current build as USDZ with simplified glass. Native export omits interactive hinges and the environment.
- Android Scene Viewer opens the red Supra with factory wheels through the bundled `supra-stock.glb`. The browser retains the current build.
- WebXR VR uses headset views and controller rays for teleporting, materials, and the two seats.

Physical-device XR verification remains open. Chromium can exercise capability detection, consent gating, session failure, export, and the standard viewer fallback. Confirm Quick Look, Scene Viewer, full-scale placement, and the headset experience on their target devices before marking those modes verified.

## Verify and build

```sh
npm run typecheck:motor-01
npm run test:motor-01
npm run dev -- --host 0.0.0.0
BASE=http://localhost:5173 npm run check:motor-01
BASE=http://localhost:5173 node scripts/motor-01/export-native.mjs
npm run build
```

Use `CHROMIUM_PATH` to choose a different browser and `EVIDENCE_DIR` to save screenshots. The export script writes the Android stock GLB and reports the path to a temporary USDZ archive.

## Asset provenance

| Asset | Source and license |
| --- | --- |
| Toyota Supra MK5 A90 | lbrtwlk, CC BY 4.0. [Original on Sketchfab](https://sketchfab.com/3d-models/toyota-supra-mk5-a90-30528ef37af844919074498f979b9515) · [License](https://creativecommons.org/licenses/by/4.0/) |
| Supra GLB used here | The credited ModVision adaptation of the same model. Configuro packed two mesh detail levels, added panel pivots and selectable materials, and re-exported the stock build for native AR. [ModVision attribution](https://modvision3d.com/legal/credits) · [Source GLB](https://assets.modvision3d.com/models/car-models/library/toyota-supra-a90-lbrtwlk.glb) |
| Signature HDR and panorama | Glasshouse Sunset by Greg Zaal and Jarod Guest. Poly Haven CC0. [Asset](https://polyhaven.com/a/glasshouse_sunset) |
| Riviera HDR and panorama | Victoria Sunset by Greg Zaal. Poly Haven CC0. [Asset](https://polyhaven.com/a/victoria_sunset) |
| Night Studio HDR | Studio Small 08 by Sergej Majboroda. Poly Haven CC0. [Asset](https://polyhaven.com/a/studio_small_08) |
| Vehicle dimensions | Toyota’s 2021 technical specification. [Toyota Media](https://media.toyota.co.uk/the-toyota-gr-supra-2-0/) |
| Environments, alternate rim and rear aero geometry, material swatches, instrument screens, and captures | Configuro implementation. The captures include the licensed Supra geometry and Poly Haven lighting. |
| Rendering and decoding | Three.js and Meshoptimizer, MIT. Geist is SIL OFL and Phosphor icons are MIT. |

MOTOR 01 is an independent Configuro demonstration. Toyota and GR Supra identify the modeled vehicle.

## Replace or rebuild the model

`scene/vehicle.ts` binds named geometry and materials to the interface. Keep the source names when repacking. To regenerate the web models with gltfpack 0.23:

```sh
gltfpack -i supra-source.glb -o public/motor-01-assets/supra-lod0.glb -kn -km -cc -si 0.53 -se 0.007 -vn 10
gltfpack -i supra-source.glb -o public/motor-01-assets/supra-lod1.glb -kn -km -cc -si 0.22 -se 0.008 -sv -vn 10
```

Update the binding and camera poses when changing geometry, then regenerate the native asset and fallback images from the updated viewer. Rebuild the display panoramas with `scripts/motor-01/prepare-hdri.py`.
