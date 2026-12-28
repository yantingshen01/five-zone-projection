---
title: Five-Zone Projection
short_description: Explore a world map and 360° photos in five zones
emoji: 🌏
colorFrom: gray
colorTo: yellow
sdk: static
app_file: index.html
pinned: false
---

# Five-Zone Projection

[Open the interactive viewer on Hugging Face](https://huggingface.co/spaces/thefan123/five-zone-projection) · [Source on GitHub](https://github.com/yantingshen01/five-zone-projection) · [Project overview](docs/overview.md)

Explore a complete 360° panorama in a single frame. The horizon, the point directly overhead and the ground beneath your feet stay on the same sheet. Drag the map to see how the same meridian can appear on both edges, then switch to the globe to follow it around Earth.

![The globe, rounded sheet and rectangular sheet with four gold zone boundaries](docs/five-zones.svg)

## Technical note

<a href="docs/Five-Zone-Projection-Technical-Note.pdf"><img src="docs/Five-Zone-Projection-Cover.png" width="240" alt="Five-Zone Projection technical note. A world map centered at 150° E shows both poles and four gold zone boundaries."></a>

**English** · [Read the PDF](docs/Five-Zone-Projection-Technical-Note.pdf) · [Cover image](docs/Five-Zone-Projection-Cover.png)

**简体中文** · [阅读 PDF](docs/Five-Zone-Projection-Technical-Note.zh-CN.pdf) · [高清封面](docs/Five-Zone-Projection-Cover.zh-CN.png)

## Try it

1. Start with **World map**. Drag horizontally or vertically to rotate. Turn on **Grid only** to see the four gold boundaries and the white graticule.
2. Move **Shape** from **Round** through **Blend** to **Rectangle**. Double-click any point to look around from that direction. Double-click again to unfold the sphere. Pinch or scroll to zoom.
3. Pick a panorama from **My scenes**, browse the **Online gallery** or paste a [Poly Haven](https://polyhaven.com/hdris) asset link into its search field. You can also import a full 2∶1 equirectangular image, such as 4096 × 2048 pixels.
4. Select **Export** to preview and download. The five-zone view produces a transparent PNG. The other views produce JPEGs. The long edge is 3840 pixels.

The app starts in English. The language button beside the title opens the chooser again. English, 简体中文, 日本語 and Español are available. A language change preserves the active scene and viewing angle. You can link directly to a language with `?lang=en`, `?lang=zh-CN`, `?lang=ja` or `?lang=es`.

**Shortcuts**  `Space` starts or pauses rotation, `R` resets the view, `G` toggles labels, `F` enters or exits focus mode and the arrow keys step between scenes.

## Run locally

Serve this folder with a static web server. For example, with Python installed, run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8000/) in a browser with WebGL 2 enabled. No build step or API key is required. The same files work as a [static Hugging Face Space](https://huggingface.co/docs/hub/spaces-sdks-static).

The app includes a world texture and 29 photographs. Additional images are loaded from Poly Haven over the network. The browser stores the chosen language, favorites and recent online scene references when local storage is available. A photo you import is processed in this tab and is cleared on reload.

## How the projection works

Four latitude circles at ±45° and ±67.5° define an equatorial belt, two intermediate bands and two polar caps. A numerical mesh maps directions on the sphere to the sheet. Local scale varies across the map, especially near the cut. This viewer is intended for exploration and visual composition.

- [English technical note and equations](docs/method.md)
- [中文技术说明与投影公式](docs/method.zh-CN.md)
- [Image credits, data sources and asset licenses](CREDITS.md)

With Node.js 22 or later, run `node tests/math.cjs` to check the sampled orientations, interpolation and inverse mapping. Run `node docs/figure.cjs` to regenerate the illustration from the projection data.
