<p id="from-five-zones-to-a-rectangle"><a href="https://yantingshen01.github.io/five-zone-projection/?lang=en"><img src="docs/five-zones-to-rectangle.webp" alt="The globe separates into five zones. They unfold, fit together as a rectangle, then narrow at the poles and roll back into a globe."></a></p>

[Watch the globe unfold into five zones (4.8-second WebM)](https://yantingshen01.github.io/five-zone-projection/docs/five-zones-to-rectangle.webm)

<p id="round-map"><a href="https://yantingshen01.github.io/five-zone-projection/?lang=en"><img src="docs/globe-to-map.webp" alt="A globe opens along the gold meridian facing you and unfolds into a rounded world map."></a></p>

# Five-Zone Projection

**See both poles and all five continents at once.**

It shows both poles, which [traditional Mercator maps](https://pro.arcgis.com/en/pro-app/3.4/help/mapping/properties/mercator.htm) leave out.

## [Open the interactive world map ↗](https://yantingshen01.github.io/five-zone-projection/?lang=en)

Drag to rotate the view. Scroll in to move inside the panorama, then scroll back out to unfold it. Choose **Round** or **Rectangle** to see the same five zones in a 16∶9 frame.

[Hugging Face app](https://thefan123-five-zone-projection.static.hf.space/index.html?lang=en) · [中文地图](https://yantingshen01.github.io/five-zone-projection/?lang=zh-CN) · [Project overview](docs/overview.md)

## 360° photography

See the sky, the ground and the entire horizon in one frame. **Pick a scene and drag to look around.** You can also import your own 360° photo or preview a 2∶1 environment panorama for a game.

<p align="center">
  <a href="https://yantingshen01.github.io/five-zone-projection/?lang=en&amp;scene=venice_sunset"><img width="49%" src="docs/scene-venice.webp" alt="Open the waterfront in Venice at sunset"></a>
  <a href="https://yantingshen01.github.io/five-zone-projection/?lang=en&amp;scene=ballroom"><img width="49%" src="docs/scene-ballroom.webp" alt="Open a sunlit Victorian ballroom with a chandelier and parquet floor"></a><br>
  <a href="https://yantingshen01.github.io/five-zone-projection/?lang=en&amp;scene=alps_field"><img width="49%" src="docs/scene-alps.webp" alt="Open a sunny meadow in the Alps"></a>
  <a href="https://yantingshen01.github.io/five-zone-projection/?lang=en&amp;scene=shanghai_bund"><img width="49%" src="docs/scene-shanghai.webp" alt="Open the Shanghai skyline from the Bund at night"></a>
</p>

### Chapel Rotunda

Watch the skylight above and the iron grille underfoot. Both turn around their own centers. In the original photo below, each stretches across an entire edge.

[![The five-zone view pans left and right inside the chapel, keeping the dome and the circular grille in view.](docs/rotunda-pan.webp)](https://yantingshen01.github.io/five-zone-projection/?lang=en&scene=sepulchral_chapel_rotunda)

**Original 2∶1 panorama** · [Andreas Mischok / Poly Haven](https://polyhaven.com/a/sepulchral_chapel_rotunda) · [Explore the chapel ↗](https://yantingshen01.github.io/five-zone-projection/?lang=en&scene=sepulchral_chapel_rotunda)

![The original equirectangular photograph of the chapel, with the ceiling at the top and the iron grille along the bottom.](online/full/sepulchral_chapel_rotunda.jpg)

### Leadenhall Market

Follow the glass roof as the view swings from one arcade to the next. You can see where the passages meet overhead and trace each one down to the cobblestones.

[![A left-to-right pan beneath the glass roof of Leadenhall Market in London.](docs/market-pan.webp)](https://yantingshen01.github.io/five-zone-projection/?lang=en&scene=leadenhall_market)

**Original 2∶1 panorama** · [Andreas Mischok / Poly Haven](https://polyhaven.com/a/leadenhall_market) · [Explore the market ↗](https://yantingshen01.github.io/five-zone-projection/?lang=en&scene=leadenhall_market)

![The original equirectangular photograph of the market, with the glass roof stretched across the upper edge.](full/market.jpg)

## Technical notes

### Illustrated technical note · 16∶9 projection

Follow the cut from the globe to the map’s edges, compare **Round** and **Rectangle**, and see how the spacing between two points changes as the view rotates. The six-page guide includes the direction equations, numerical checks and a 360° photograph of the Chapel Rotunda.

<a href="docs/Five-Zone-Projection-Technical-Note-v2.pdf"><img src="docs/Five-Zone-Projection-v2-cover.jpg" width="270" alt="Five-Zone Projection, illustrated technical note v2. The rounded world map and a scale showing the latitude range of each zone."></a>

**PDF** · [English](docs/Five-Zone-Projection-Technical-Note-v2.pdf) · [简体中文](docs/Five-Zone-Projection-Technical-Note-v2.zh-CN.pdf)

**On GitHub** · [Method and implementation](docs/method-v2.md) · [现行投影方法与实现](docs/method-v2.zh-CN.md)

The unfolding animations above illustrate the original design. The guide shows the two layouts in the current viewer.

<details>
<summary>Original technical note (archived) · 初版技术笔记（存档）</summary>

The first implementation used a 181 × 181 grid per quadrant and continuous interpolation between outlines. Its measurements apply only to that version.

<a href="docs/Five-Zone-Projection-Technical-Note.pdf"><img src="docs/Five-Zone-Projection-Cover.png" width="240" alt="Five-Zone Projection technical note. A world map centered at 150° E shows both poles and four gold zone boundaries."></a>

**English** · [Read the PDF](docs/Five-Zone-Projection-Technical-Note.pdf) · [Cover image](docs/Five-Zone-Projection-Cover.png)

**简体中文** · [阅读 PDF](docs/Five-Zone-Projection-Technical-Note.zh-CN.pdf) · [高清封面](docs/Five-Zone-Projection-Cover.zh-CN.png)

[Original method](docs/method.md) · [原版技术说明](docs/method.zh-CN.md) · [Original projection diagram](docs/five-zones.svg)

</details>

## Try it

1. Start with **World map**. Drag horizontally or vertically to rotate. Turn on **Grid only** to see the four gold boundaries and the white graticule.
2. Choose **Round** or **Rectangle**. Double-click or double-tap a point to look around from that direction. Repeat the gesture to unfold the sphere. Pinch or scroll to zoom.
3. Pick a panorama from **My scenes** or click the **Online gallery** card. In the gallery, you can also paste a [Poly Haven](https://polyhaven.com/hdris) asset link into the field at the top. To use your own image, import a full 2∶1 equirectangular panorama, such as 4096 × 2048 pixels.
4. Select **Export** to preview and download. The five-zone view produces a PNG with transparent corners for Round and a filled frame for Rectangle. The other views produce JPEGs. The long edge is 3840 pixels.

The app starts in English. The language button beside the title opens the chooser again. English, 简体中文, 日本語 and Español are available. A language change preserves the active scene and viewing angle. You can link directly to a language with `?lang=en`, `?lang=zh-CN`, `?lang=ja` or `?lang=es`.

**Shortcuts**  `Space` starts or pauses rotation, `R` resets the view, `G` toggles labels, `F` enters or exits focus mode and the arrow keys step between scenes.

## Run locally

Serve this folder with a static web server. For example, with Python installed, run

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local viewer](http://127.0.0.1:8000/) in a browser with WebGL 2 enabled. No build step or API key is required. The same files work as a [static Hugging Face Space](https://huggingface.co/docs/hub/spaces-sdks-static).

The app includes a world texture and 29 photographs. To open a bundled photograph directly, use its Poly Haven asset ID, for example `?lang=en&scene=sepulchral_chapel_rotunda`. Other links open the world map. Additional images are loaded from Poly Haven over the network. The browser stores the chosen language, favorites and recent online scene references when local storage is available. A photo you import is processed in this tab and is cleared on reload.

## How the projection works

[View the two current layouts](docs/five-zones-v2.svg)

Four latitude circles at ±45° and ±67.5° define an equatorial belt, two intermediate bands and two polar caps. A numerical mesh maps directions on the sphere to the sheet. Local scale varies across the map, especially near the cut. This viewer is intended for exploration and visual composition.

- [Current projection and equations](docs/method-v2.md) · [现行投影与公式](docs/method-v2.zh-CN.md)
- [Image credits, data sources and asset licenses](CREDITS.md)

With Node.js 22 or later, run `node tests/math.cjs` from the project root to check the current projection.
