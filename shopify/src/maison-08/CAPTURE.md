# MAISON 08 — Capture Studio

This opt-in studio renders the genuine Morphix tower, marina, lights, sea, traffic and pedestrians frame by frame, using a separate Three.js camera and deterministic animation time. No AI footage, screen recording or interpolated frames. No API keys or upload. It exports silent VP8/IVF source clips; the editor supplies licensed music, captions and cuts separately.

## Run locally

Use the repository's existing Node/npm toolchain and a current desktop Chromium browser with WebGL and WebCodecs support. From the repo root:

```sh
npm ci
npm run test:maison-capture
npm run theme:maison-08
npm run dev
```

Open `http://localhost:5173/shopify-templates/maison-08?capture=1`, wait for 3D loading, and click **Capture Studio**. Preview deployments use the same route. The production build runs `theme:maison-08` automatically before copying theme assets. Storefront visitors without the query see the normal viewer; no capture interface is enabled on product/residence routes or Shopify installations.

Start with 720p/30 fps as a smoke test. For master footage choose 1080×1920 or 1920×1080, 60 fps. Every 4-second shot renders exactly 240 frames, even if the GPU needs longer than four seconds. Six camera paths use existing world coordinates: waterfront reveal, yacht club tracking, street crane, façade slide, aerial flyover and night approach. A visual preview/QC of each shot is still required on the actual WebGL renderer.

The render cancels safely, limits encoded buffers to 96 MiB, and restores the original live viewport. Chrome needs a supported VP8 encoder; if unavailable, try 720p/30 fps or another Chromium device. Keep the tab in the foreground. No production credentials or environment variables are required.

## Convert and verify

```sh
ffmpeg -i MAISON08-waterfront-reveal-1080x1920-60fps.ivf -c:v libx264 -crf 17 -preset slow -pix_fmt yuv420p -movflags +faststart waterfront.mp4
ffprobe -v error -select_streams v:0 -count_frames -show_entries stream=width,height,r_frame_rate,nb_read_frames waterfront.mp4
```

Expect 1080×1920, 60/1 and 240 frames for that four-second preset. Use the same commands in macOS/Linux shells or Windows PowerShell with FFmpeg on PATH. Inspect the first/middle/last frames for framing, scene motion and real rendered pixels before editing. This is a source-capture feature, not a publishing system.

## Headless capture and CI

With the dev server already running, this command drives the same Capture Studio through the local storefront. It requires Chrome/Chromium, FFmpeg and FFprobe on PATH. For example, on Linux:

```sh
CHROMIUM_PATH=/usr/bin/google-chrome CAPTURE_SIZE=720x1280 CAPTURE_FPS=24 node scripts/templates/render-maison-capture.mjs
```

Choose `CAPTURE_SIZE=1920x1080`, `CAPTURE_FPS=60`, and `CAPTURE_SHOTS=waterfront-reveal,marina-glide,street-rise,facade-slide,aerial-orbit,night-dolly` for individual landscape masters. In PowerShell, assign these as `$env:VARIABLE = 'value'` before running the Node command. `CAPTURE_OUT` defaults to `capture-output/`; set `CHROMIUM_PATH` to the installed browser's executable. Render one shot first to measure runtime; CPU-only SwiftShader may be slow, but does not change the encoded timeline. The script verifies dimensions, exact decoded frame count, frame rate and frame variation, and writes IVF, MP4, contact sheets and a JSON manifest. Visual inspection is still required.

The branch-only `MAISON 08 Capture Studio QA` GitHub Actions job runs the standard 720p/24 fps smoke test without deployment or repository secrets. Its artifact expires after one day. It can be run manually once the workflow is on the default branch; do not merge just to trigger this QA.
