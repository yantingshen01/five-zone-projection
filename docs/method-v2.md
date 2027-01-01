# Five-Zone Projection · Current 16∶9 method

[简体中文](method-v2.zh-CN.md) · [Original technical note](method.md) · [Implementation](../projection.js)

The four boundaries remain at source latitudes $\pm45^\circ$ and $\pm67.5^\circ$. In a panorama, latitude measures elevation above the horizon. The scene, the white graticule and the four gold boundaries all use the same direction lookup. Rotating the camera moves them together.

The original note describes a 181 × 181 longitude–latitude grid per quadrant and a continuous linear blend between two outlines. The current viewer offers **Round** and **Rectangle** as two separately calibrated 16∶9 layouts. They share directions and triangle connectivity. The transition into **Look around** changes the viewing geometry.

## 1. Sampling the sphere

Use camera axes right, up and forward. In one quadrant, sample an auxiliary disk at angular indices $i=0,\ldots,216$ and radial indices $j=0,\ldots,176$. Let $A=\tan(56.25^\circ)$ and $s=j/176$. The radius and the angular breakpoint are

$$
r=s(0.49+0.51s),\qquad \theta_c=\arcsin\big(A(\sqrt{2}-1)\big).
$$

Interpolate $\theta$ linearly from $0$ to $\theta_c$ to $\pi/2$ at indices $0$, $\operatorname{round}(216\theta_c/(\pi/2))$ and $216$. This places a sample on the rectangular corner direction. Set $U=r\cos\theta$, $V=r\sin\theta$, $b=1-r^2$, $f=b^2+4V^2$ and $h=4A^2r^2$. The uncorrected unit direction is

$$
\mathbf d=\frac{(4AUb,\ 4AV(1+r^2),\ f-h)}{f+h}.
$$

The center points forward. The rim follows the cut on the rear meridian. Each quadrant has 217 × 177 stored samples, including repeated center entries. A fan covers the first ring, then two triangles cover each cell between adjacent rings. This gives $216(2\cdot176-1)=75{,}816$ triangles per quadrant.

## 2. Placing the samples

The screen coordinates are numerical data. The direction formula alone leaves their placement undetermined. In [projection.js](../projection.js), `trialSheet` decodes seven single-precision numbers per sample, $(X_R,Y_R,x,y,z,X_T,Y_T)$, with $R$ for Round, $T$ for Rectangle and $(x,y,z)=\mathbf d$. Coordinates use half-widths and half-heights with positive $Y$ up. The code reflects the quadrant across both axes and reuses the stored triangle indices.

Round applies a small off-axis rotation in the $xz$ plane. Rectangle has its own correction for the equatorial belt. In the level calibration, the horizontal fit at a given latitude uses $t=|\lambda_\mathrm{camera}|/90^\circ$ and

$$
X(t)=t(c_0+c_1t^2+c_2t^4).
$$

Three reference positions at $67.5^\circ$, $90^\circ$ and $130^\circ$ determine the coefficients. The odd extension gives matching slopes across the central meridian. A horizontal shift from $X$ to $X'$ also changes the height by $H(X')-H(X)$ along the reference parallel $H$. This spreads the adjustment across the belt and avoids a narrow local change of scale.

The resulting offsets are stored as signed 16-bit pairs in units of $2^{-20}$. `trialArcGain` fades them out between 10° and 60° of absolute pitch and as the sheet wraps. `rectangleExitWeights` adjusts the outer part of the rectangular layout at steep pitches. The viewer reuses the stored data while dragging.

## 3. From a screen point to a direction and back

`trialPick(u,v,o,viewport)` takes normalized coordinates from the top left and the viewport width divided by height. Let $P=(2u-1,1-2v)$ and let $(X_k,Y_k,W_k)$ denote the homogeneous screen coordinates of a triangle's vertices after fitting the viewport. For a visible hit, solve for nonnegative weights

$$
\sum_k\alpha_k=1,\qquad
\sum_k\alpha_k\big((X_k,Y_k)-W_kP\big)=0,\qquad
\sum_k\alpha_k W_k>0.
$$

Normalize $\sum_k\alpha_k\mathbf d_k$. Apply the Round correction if active and the rear correction `bank` where $z<0$. With the resulting $(x,y,z)$, pitch $p$ and heading $h_0$, compute

$$
Y=y\cos p+z\sin p,\qquad Z=z\cos p-y\sin p,\qquad \rho=\sqrt{x^2+Z^2}.
$$

For $Yp<0$, `fan` adjusts $Z$ to $F$ for the longitude calculation only. Elsewhere $F=Z$. The wrapped longitude and latitude are

$$
\lambda=\operatorname{wrap}(h_0+\operatorname{atan2}(x,F)),\qquad
\phi=\operatorname{atan2}(Y,\rho).
$$

The API uses degrees. `trialProject(lon,lat,o,viewport)` reverses these corrections, using scalar bisection for the nonlinear angles. It finds the triangle containing the direction, interpolates the homogeneous coordinates and divides by the interpolated $W$. Both functions can return `null` outside the visible domain.

On the unfolded sheet $W=1$. During the transition, each vertex moves toward the sphere along a path based on its own direction, with $W=1-e+ez$ for the eye parameter $e$. Keeping $W$ through interpolation accounts for perspective. The camera transition is controlled by [app.js](../app.js).

## 4. Checking this version

Run `node tests/math.cjs` from the repository root. The [test source](../tests/math.cjs) defines the sampled views and tolerances. When comparing directions near the seam or poles, compare unit vectors because several longitude values can describe the same point.

The JavaScript check on the unfolded 16∶9 geometry used 12 relative longitudes and 12 latitudes at each of 15 pitches from −90° to +90°. It projected each direction onto the screen and recovered it from that point.

| Layout | Direction round trips | Maximum unit-sphere chord error (rounded) |
| --- | ---: | ---: |
| Round | 2,160 | $6.67\times10^{-10}$ |
| Rectangle | 2,160 | $1.20\times10^{-9}$ |

The triangle check accounted for reflection and found positive oriented areas at one level Round view and ten sampled Rectangle pitches. A separate pan check measures how the projected width of a 4° span changes across the rectangular view.

Round-trip error measures agreement between the two calculations. It does not quantify visible distortion or animation smoothness. Local scale varies. Sampled checks do not establish equal area, conformality or global invertibility. The counts and errors in the [original PDF](Five-Zone-Projection-Technical-Note.pdf) belong to the original implementation only.
