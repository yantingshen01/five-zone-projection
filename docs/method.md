# Five-Zone Projection

> **Original technical note** · [Read the current 16∶9 method](method-v2.md)
>
> The 181 × 181 grid per quadrant, linear interpolation between outlines, diagram and numerical results in this note apply only to the [original implementation at 6dd7af5](https://github.com/yantingshen01/five-zone-projection/tree/6dd7af5f51c999aeef302c5057036aaa2c2017e4). To reproduce the experiments below, run the commands from the root of that revision.

**A numerical method for unfolding a full sphere into a 16∶9 frame** · [中文](method.zh-CN.md)

The viewer shows a full turn of the horizon, the zenith and the nadir on one sheet. Four latitude circles define the five regions. A camera rotation, a calibrated mesh and a triangle interpolation rule determine where each ray lands. This note gives the forward and inverse equations for the unfolded view and measurements that can be repeated with the supplied data.

![The four gold parallels on a globe and on the rounded and rectangular sheets](five-zones.svg)

*The left view shows one hemisphere. Both sheets show the full sphere at zero pitch. The gold boundaries come from the application, with fewer white grid lines for clarity.*

## 1. The five zones and the cut

For a map, $\lambda$ and $\phi$ denote longitude and latitude. For a panorama they denote azimuth and elevation. With $\phi$ in degrees, the equatorial belt has $|\phi|<45$, the two shoulder bands have $45\leq|\phi|<67.5$, and the two caps have $67.5\leq|\phi|\leq90$. Adjacent zones share their boundary curves.

The angular widths from south to north are 22.5°, 22.5°, 90°, 22.5° and 22.5°. On a unit sphere the area fraction between two latitudes is $(\sin\phi_2-\sin\phi_1)/2$. The middle belt therefore covers 70.71% of the sphere, each shoulder 10.84% and each cap 3.81%.

**One cut opens the sheet.** It follows the back meridian of the camera from camera latitude −67.5° to +67.5°. Both edges of this cut represent the same rays. Beyond its endpoints the two halves meet on the vertical axis. At zero pitch the geographical poles lie inside the outline. As pitch changes, the cut moves relative to the source sphere. The four gold parallels stay tied to the source latitudes, even as the camera turns.

## 2. From a source ray to a mesh cell

Let $h$ denote the longitude at the centre and $p$ the upward camera pitch. Write $D=\pi/180$. From here on, $\lambda,\phi,h,p$ are in radians. For a full equirectangular image with normalized coordinates $(s_x,s_y)$ measured from the upper left, $\lambda=2\pi(s_x-1/2)$ and $\phi=\pi(1/2-s_y)$. Set $l=\mathrm{wrap}(\lambda-h)$ in $[-\pi,\pi)$ and rotate the unit direction into the camera frame.

$$
x=\cos\phi\sin l,\quad y=\sin\phi,\quad z=\cos\phi\cos l
$$

$$
y_c=y\cos p-z\sin p,\qquad z_c=z\cos p+y\sin p
$$

$$
a=\operatorname{atan2}(x,z_c)/D,\qquad
b=\operatorname{atan2}(y_c,\sqrt{x^2+z_c^2})/D
$$

The camera coordinates $a,b$ are in degrees. This is `tiltRay` with its three arguments $l/D,\phi/D,-p/D$. For each quadrant, a 181 × 181 grid stores pairs of plane coordinates at 1° longitude and 0.5° latitude steps. Choose the receding half when $bp<0$, otherwise the near half. At zero pitch both halves use the same table. Reflect horizontally by the sign of $a$.

$$
i=\min(179,\lfloor |a|\rfloor),\quad j=\min(179,\lfloor 2|b|\rfloor),
\quad u=|a|-i,\quad v=2|b|-j
$$

Denote the four corners by $A=G_{ij}$, $B=G_{i+1,j}$, $C=G_{i,j+1}$ and $E=G_{i+1,j+1}$. For $j<179$, the diagonal runs from $A$ to $E$. The plane point $P=(X,Y)$ is

$$
P=\begin{cases}
(1-u)A+(u-v)B+vE & u\geq v,\\
(1-v)A+(v-u)C+uE & u<v.
\end{cases}
$$

On the final row $j=179$ the two top corners collapse to the pole $T$. Its single triangle uses

$$
P=(1-v)\big((1-u)A+uB\big)+vT.
$$

All weights are nonnegative and sum to one. Both interior formulas reduce to $(1-u)A+uE$ on the diagonal. Neighbouring triangles interpolate their common edge identically, giving continuous positions wherever the chart is joined. Slopes may change across triangle edges.

For $H=9\pi/16$, normalized screen coordinates measured from the upper left are

$$
U=\tfrac12+\operatorname{sgn}(a)X/(2\pi),\qquad
V=\tfrac12-\sigma Y/(2H).
$$

Here $\sigma$ is the sign of $b$, taking the sign of pitch on the equator and +1 if both are zero. Multiply by image width and height to obtain pixel coordinates. For example, with the rounded shape and $h=0$, the point (120.75°, 35.2°) maps to (0.775866, 0.285413) at level and (0.668787, 0.265727) at pitch +42.15°.

## 3. How the mesh is built

The numerical definition includes the reference arrays in [assets.js](https://github.com/yantingshen01/five-zone-projection/blob/6dd7af5f51c999aeef302c5057036aaa2c2017e4/assets.js) and the correction functions in [projection.js](https://github.com/yantingshen01/five-zone-projection/blob/6dd7af5f51c999aeef302c5057036aaa2c2017e4/projection.js). The four zone boundaries alone leave infinitely many possible distributions of rays. The release provides the numerical tables directly. It does not include an analytic generator for the original table values.

- **Level presets.** `SOFT`, `GRID` and `BASE` each store 65,522 single-precision values. A vertex begins at offset $2(181j+i)$. `SOFTRIM` and `GRIDRIM` store 136 outline points each. `smoothShoulder` softens the scale change near 45°. `levelChart` smooths the outer shoulder and resamples the band around 50° along meridians.
- **Cap construction.** `fillCaps` fits the angular displacement at the 67.5° ring and its radial derivative by a discrete sine expansion. For the corresponding sine coefficients $A_n$ and $L_n$, set $B_n=(L_n-nA_n)/2$. With $r=(180-j)/45$ and $\theta_0=iD$, the cap before later corrections is

$$
\theta=\theta_0+\sum_{n=1}^{179}r^n[A_n+B_n(r^2-1)]\sin(n\theta_0),
\quad (X,Y)=(r_x r\sin\theta,\ c_y-r_y r\cos\theta).
$$

Here $c_y$ is the table's pole height, $r_y=H-c_y$, and $r_x$ comes from the horizontal sample at $(i,j)=(90,169)$ scaled by $45/11$. At $r=1$ each mode matches its value and derivative. At $r=0$ the angular correction vanishes.

To compute the coefficients, take the table coordinates $(X_{ij},Y_{ij})$ before the cap is filled. The angular residual and a one-sided estimate of its outward derivative give

$$
d_{ij}=\operatorname{atan2}\!\left(\frac{X_{ij}}{r_x},\frac{c_y-Y_{ij}}{r_y}\right)-iD,
\qquad
l_i=45(1.5d_{i,135}-2d_{i,136}+0.5d_{i,137}).
$$

$$
(A_n,L_n)=\frac{1}{90}\sum_{i=1}^{179}(d_{i,135},l_i)\sin(niD).
$$

For example, to adjust the arc of a shoulder without moving the entire sheet, the level rounded view resamples the mesh at row $j+\delta$ by cubic interpolation along each meridian. In half-degree row units the offset is

$$
\delta=2.44\cos^4\!\left(\pi\frac{j-100}{48}\right)
\left(\frac{i-90}{90}\right)^{5/2}
\quad (90<i\leq180,\ 76<j<124).
$$

Outside this range $\delta=0$. The maximum shift is 1.22° at the rear meridian. This moves the image and the grid together.

- **Outline slider.** For $0<s<25$, `baseProjection` blends the rounded and `GRID` tables with weight $s/25$. For $25<s<100$, it blends the outer region $i\geq46,\ 1\leq j<135$ towards `BASE` with weight $(s-25)/75$. `roundCorners` adjusts the boundary along lines of constant $Y-X$ and spreads the correction inward. At 100% the rectangular boundary is pinned explicitly. The three buttons select 0%, 50% and 100%. The internal knot at 25% is separate.
- **Tilted views.** The code prepares control meshes every 4.5° in absolute pitch. `rawMesh` adjusts the cap, front and rear regions. At 0%, `roundFrame` compares corresponding rays at neighbouring pitches, carries the level constraint along those rays and regulates how the pole splits across the rim. At 25% and above the controls come directly from `rawMesh`. For shapes between 0% and 25%, `control` blends the finished control meshes at those endpoints.

Let $k+t=|p|/(4.5D)$ with integer $k$ and $0\leq t<1$. For controls $Q_{k-1}$ through $Q_{k+2}$, the ordinary cubic B-spline weights are

$$
\frac16\big((1-t)^3,\ 4-6t^2+3t^3,\ 1+3t+3t^2-3t^3,\ t^3\big).
$$

Near zero the implementation changes the controls to recover the exact level mesh $G_0$. With $S(x)=q^2(3-2q)$ and $q=\min(1,\max(0,x))$, set $w=S((70-s)/45)$. If $Q_1'$ denotes the other half at the first positive pitch, the equivalent controls are $Q_{-1}=(1-w)Q_1+wQ_1'$ and $Q_0=1.5G_0-(Q_{-1}+Q_1)/4$. Substitution at $t=0$ gives $G_0$. Beyond 90° the control index reflects and the two halves swap. `matchOutline` restores the silhouette after blending.

**Why the centre can look pointed.** A height difference proportional to $|X|$ produces a corner under reflection. At full strength `roundJoin` multiplies this difference near the axis by a factor asymptotic to $|X|/R$ for a positive smoothing radius $R$. The leading term then scales as $X^2$. The adjustment tapers with distance and pitch. This is a local construction on sampled data.

## 4. Inverse mapping and limits

Undo the screen scaling and test the two triangles in each candidate cell. For a triangle $(A,F,K)$ let $M=[F-A,\ K-A]$. If $\det M>0$, compute

$$
(m,n)^{\mathsf{T}}=M^{-1}(P-A).
$$

For $m,n\geq0$ and $m+n\leq1$, recover $(u,v)=(m+n,n)$ on $(A,B,E)$ or $(m,m+n)$ on $(A,E,C)$. The last row gives $(u,v)=(m/(1-n),n)$ for $n<1$. Restore the signs, invert the camera rotation and add the heading. `pickHalf` uses small numerical tolerances. `unproject` can try the opposite half when the tilted equator crosses the screen centre. Outside the outline it returns no hit. Longitude at a pole is indeterminate, and the two banks of the cut duplicate a direction.

For an ordinary triangle at level, measure local distortion with the Jacobian in an orthonormal east–north frame,

$$
J=\left[\frac{P_u}{D\cos\phi},\frac{2P_v}{D}\right].
$$

The table reports the absolute determinant in chart units per unit-sphere area and the ratio of the largest to smallest singular value. A ratio of 1 would mean equal scaling in every direction at that point.

| Longitude relative to centre | Latitude | Area factor | Stretch ratio |
| ---: | ---: | ---: | ---: |
| 10.75° | 30.2° | 0.9271 | 1.0866 |
| 158.75° | 30.2° | 1.9761 | 1.7911 |
| 113.75° | 60.2° | 1.7664 | 1.9720 |
| 85.75° | 80.2° | 1.9367 | 2.3367 |

These rounded-view measurements show variation in area and direction-dependent scaling. The projection is neither equal-area nor conformal. Moving a feature across the sheet can change its apparent shape, particularly near the cut.

## 5. Reproduction

From the repository root with Node.js 22 or newer, run

```sh
node tests/math.cjs
node docs/figure.cjs
```

The [test](https://github.com/yantingshen01/five-zone-projection/blob/6dd7af5f51c999aeef302c5057036aaa2c2017e4/tests/math.cjs) checks 55 combinations of shape and pitch. It found no nonpositive orientation in 7,108,200 triangle checks across the two stored halves. For 7,920 interior rays the independent interpolation and the implementation agreed to within $10^{-12}$ in normalized screen distance. The maximum round-trip error in unit-direction chord distance was below $10^{-6}$. The [diagram script](https://github.com/yantingshen01/five-zone-projection/blob/6dd7af5f51c999aeef302c5057036aaa2c2017e4/docs/figure.cjs) regenerates the figure using the same mesh data.

For 40 shape and pitch combinations, the spline control equations above agreed with sampled interior vertices to within $10^{-6}$ chart units per coordinate.

These tests check selected numerical cases. They do not establish global injectivity at every slider value, a smooth derivative across all edges, or a bound on distortion during motion.
