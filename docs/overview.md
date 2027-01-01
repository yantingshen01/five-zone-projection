# Five-Zone Projection

## Short description

An interactive world map and 360° photo viewer that unfolds the horizon, sky and ground into one adjustable image.

## Project summary

A conventional perspective view shows a small part of a panorama at a time. Five-Zone Projection lets you see an entire sphere at once, then move back inside it to inspect a detail. Start with the world map, drag a pole toward the center, and zoom in to look around.

Four latitude circles define five regions. The image and its reference lines share one mapping. Round and Rectangle use the same sampled directions with separate 16∶9 layouts. The [current method](method-v2.md) explains how the viewer projects directions, picks points and moves into the panorama. The [original note](method.md) records the earlier implementation and its measurements.

The viewer runs in the browser. It includes a world map, 29 panoramas, a searchable Poly Haven gallery, local image import and high-resolution export. Visitors can switch between English, Simplified Chinese, Japanese and Spanish without losing their view.

## One-minute demonstration

- **0–15 seconds** · Rotate the world map and tilt toward the North Pole. Toggle Grid only to reveal the four gold boundaries.
- **15–30 seconds** · Compare Round and Rectangle. Scroll in to see the edges wrap around the viewpoint, then scroll back out.
- **30–45 seconds** · Choose an indoor panorama. Double-click the ceiling to inspect it, then double-click to unfold the scene again.
- **45–60 seconds** · Switch languages without moving the camera. Hide the labels and preview a transparent PNG export.
