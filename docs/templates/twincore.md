# TWINCORE industrial digital twin

TWINCORE is a standalone Configuro application at `/twincore/`. The gallery lists it under **Industrial digital twin**. The campus and interiors are rendered in WebGL on both desktop and mobile. The interface is based on the provided campus and asset-inspection references.

## Explore the demo

- **Overview** opens the Northport campus. Click a building or a pin to fly into the warehouse, assembly hall, or utilities area.
- **Assets** shows the equipment directory and inspector. Click a pin, select a machine in the scene, or search by name or identifier.
- **Live events** shows timestamped state changes, filterable event history, and simulation scenarios. Select a machine and set Operational, Warning, or Offline. Choose Automatic cycle to resume the scheduled scenario for that machine.
- **Analytics** compares live readings and simulated historical trends. Use the equipment, metric, and period selectors.
- **Maintenance** shows fictional service records that can be filtered by equipment or searched. Open a record for the service notes or follow its link to the machine.

Drag to orbit. Use right-drag, the Pan camera button, or two-finger movement to pan. Scroll or pinch to zoom, or use the dedicated buttons. The camera menu offers isometric, top-down, and eye-level presets. Select equipment to enable its close-up. When the scene is focused, arrow keys orbit, plus and minus zoom, and Home resets. The frame supports fullscreen and reduced-motion preferences. If WebGL fails, equipment, telemetry, and navigation remain available through the dashboard.

## Implementation

`src/twincore/catalog.ts` defines the campus areas, equipment, coordinates, and maintenance entries. `telemetry.ts` produces deterministic readings and events from the current tick, equipment definitions and scenario overrides. The browser advances the simulation every two seconds. Live readings are retained for up to 1,200 ticks. Older charts use deterministic simulated history. All data lives in the current browser session and resets on reload.

`scene/campus.ts` builds instanced campus geometry. `scene/interiors.ts` loads on demand and supplies animated machinery and selection volumes. `scene/viewer.ts` handles camera transitions, status lights, shadow updates, variable pixel budgets, and renderer cleanup. Scene animation pauses when hidden or outside the viewport. The DOM dashboard shares state with the viewer and uses SVG charts. The app uses the repository’s React, Three.js, Phosphor icons, and Geist packages. TypeScript and its React and Three typings are the only added development dependencies.

The Vite entry is `twincore/index.html`. The production build emits `dist/twincore/index.html` and publishes through the existing GitHub Pages workflow. Views use hash links so direct entry works on static hosting. The Shopify demos continue to build from their own list and theme.

## Verify

```sh
npm ci
npm run typecheck:twincore
npm run test:twincore
npm run dev -- --host 0.0.0.0
npm run check:twincore
npm run build
```

Set `BASE` for a different server origin, `CHROMIUM_PATH` for a different Chromium binary, or `EVIDENCE_DIR` to retain local captures. The browser test covers gallery filtering, 3D camera interactions, all three interiors, asset selection and search, an offline scenario, chart controls, maintenance records, a phone-sized viewport and WebGL-disabled operation.

## Asset sources

| Asset | Source and use |
| --- | --- |
| Campus, structures, terrain textures, interior equipment, parked-car proxies, truck and forklift | Original procedural geometry and Blender models created for Configuro. The truck and forklift ship as named nodes in Meshopt-compressed `fleet.glb`. |
| Visitor car | Khronos **Toy Car** by Guido Odendahl and Eric Chadwick, 2020, under CC0 1.0. Cameras and source textures were removed. The scene uses decimated meshes and new fleet materials. [Source and license](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar) |
| Gallery cover and social card | Captured from the actual TWINCORE desktop rendering. These images are used for gallery and sharing metadata. |
| Three.js and Meshopt | MIT-licensed rendering and model decoding. [Three.js license](https://github.com/mrdoob/three.js/blob/dev/LICENSE) · [meshoptimizer license](https://github.com/zeux/meshoptimizer/blob/master/LICENSE.md) |
| Phosphor and Geist | Existing Configuro dependencies. [Phosphor MIT license](https://github.com/phosphor-icons/react/blob/main/LICENSE) · [Geist SIL OFL](https://github.com/vercel/geist-font/blob/main/OFL.txt) |

Rebuild the original fleet and optimized visitor car with Blender and gltfpack 0.23.

```sh
blender -b --python scripts/twincore/models.py -- /tmp/twincore-fleet.glb
gltfpack -i /tmp/twincore-fleet.glb -o public/twincore-assets/fleet.glb -cc -kn -km
curl -L https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/ToyCar/glTF-Binary/ToyCar.glb -o /tmp/twincore-car-source.glb
blender -b --python scripts/twincore/visitor-car.py -- /tmp/twincore-car-source.glb /tmp/twincore-car.glb
gltfpack -i /tmp/twincore-car.glb -o public/twincore-assets/visitor-car.glb -cc -kn -km
```

## Guided incident replay

Choose **Start incident replay** on Facility overview to open the CV-211 sortation line. The simulated sequence presents baseline, outage, and recovery using a separate telemetry snapshot. It advances every four seconds unless paused. **Next stage** advances and pauses for step-by-step inspection; **Play again** repeats the same readings and transitions, and **Exit replay** restores the previous dashboard view and its ongoing simulation. Follow the event log or asset inspector during playback to see the same equipment state reflected in both.
