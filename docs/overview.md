# Five-Zone Projection

## Short description

An interactive world map and 360° photo viewer that unfolds the horizon, sky and ground into one adjustable image.

## Project summary

A conventional perspective view shows a small part of a panorama at a time. Five-Zone Projection lets you see an entire sphere at once, then move back inside it to inspect a detail. Start with the world map, drag a pole toward the center, and watch the same geography move between the globe and the unfolded sheet.

Four latitude circles define five regions. The renderer rotates the viewing direction, projects it through a numerical mesh, and uses the same geometry for the image and its reference lines. A continuous shape control moves from a rounded outline to a rectangle. The [technical note](method.md) gives the equations, mesh data references and reproducible tests, including measurements of the remaining distortion.

The viewer runs in the browser. It includes a world map, 29 panoramas, a searchable Poly Haven gallery, local image import and high-resolution export. Visitors can switch between English, Simplified Chinese, Japanese and Spanish without losing their view.

## One-minute demonstration

- **0–15 seconds** · Rotate the world map and tilt toward the North Pole. Toggle Grid only to reveal the four gold boundaries.
- **15–30 seconds** · Compare Round, Blend and Rectangle. Select Globe to see how the two outer edges meet on the sphere.
- **30–45 seconds** · Choose an indoor panorama. Double-click the ceiling to inspect it, then double-click to unfold the scene again.
- **45–60 seconds** · Switch languages without moving the camera. Hide the labels and preview a transparent PNG export.
