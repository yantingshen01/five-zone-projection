// Run with Node.js 22+. No network, WebGL, or third-party packages needed.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const D = Math.PI / 180;
const H = 9 * Math.PI / 16;

function readEngine(dir = root) {
  // The app uses browser scripts with shared lexical bindings.
  const source = ['assets.js', 'projection.js']
    .map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
  return Function(source + '\nreturn {projection, project, unproject, tiltRay, sides, halfMesh, baseProjection, control};')();
}

function xy(g, i, j) {
  const k = 2 * (181 * j + i);
  return [g[k], g[k + 1]];
}

// Evaluate the scalar weights in the technical note independently of project().
function interpolate(e, g, lon, lat) {
  const z = e.halfMesh(g, lat);
  const a = Math.abs(lon), b = 2 * Math.abs(lat);
  const i = Math.min(179, Math.floor(a)), j = Math.min(179, Math.floor(b));
  const u = a - i, v = b - j;
  const weights = j === 179 ? [(1-u)*(1-v), u*(1-v), 0, v]
    : u >= v ? [1-u, u-v, 0, v] : [1-v, 0, v-u, u];
  const corners = [xy(z,i,j), xy(z,i+1,j), xy(z,i,j+1), xy(z,i+1,j+1)];
  const component = k => corners.reduce((s, p, n) => s + weights[n] * p[k], 0);
  const sy = Math.sign(lat) || g.nearSign || 1;
  return [.5 + Math.sign(lon)*component(0)/(2*Math.PI), .5 - sy*component(1)/(2*H)];
}

// Count signed triangles in one stored quadrant before reflecting the x axis.
function checkOrientation(g) {
  let count = 0;
  for (let j = 0; j < 180; ++j) for (let i = 0; i < 180; ++i) {
    const k = 2 * (181 * j + i);
    const det = (a, b) => (g[k+a]-g[k]) * (g[k+b+1]-g[k+1])
      - (g[k+a+1]-g[k+1]) * (g[k+b]-g[k]);
    if (!(det(2,364) > 0 && (j === 179 || det(364,362) > 0)))
      throw Error('Non-positive orientation in cell ' + i + ', ' + j);
    count += j === 179 ? 1 : 2;
  }
  return count;
}

// Ray distance remains meaningful when a longitude wraps to the other bank.
function ray(lon, lat) {
  const a = lon*D, b = lat*D;
  return [Math.cos(b)*Math.sin(a), Math.sin(b), Math.cos(b)*Math.cos(a)];
}
function distance(a, b) {
  return Math.hypot(...a.map((v, i) => v-b[i]));
}

function distortion(g, lon, lat) {
  const i = Math.floor(lon), j = Math.floor(lat*2);
  assert(lon - i > 2*lat - j && j < 179 && lon > 0 && lat > 0);
  const a = xy(g,i,j), b = xy(g,i+1,j), d = xy(g,i+1,j+1);
  const east = b.map((x, k) => (x-a[k]) / (D*Math.cos(lat*D)));
  const north = d.map((x, k) => (x-b[k]) * 2/D);
  const area = east[0]*north[1]-east[1]*north[0];
  const tr = east.concat(north).reduce((s,v) => s+v*v, 0);
  const ratio = (tr + Math.sqrt(Math.max(0,tr*tr - 4*area*area))) / (2*area);
  return [lon, lat, area, ratio];
}

// Recover the equivalent end controls from the note. Use interior vertices
// so that the final outline correction leaves the spline value unchanged.
function pitchCheck(e, shape, pitch) {
  const base = e.baseProjection({shape}), g = e.projection({shape,tilt:pitch});
  const r = pitch / 4.5, k = Math.floor(r), t = r-k;
  const basis = [(1-t)**3, 4-6*t*t+3*t**3, 1+3*t+3*t*t-3*t**3, t**3];
  const q = Math.max(0,Math.min(1,(70-shape)/45)), w = q*q*(3-2*q);
  let err = 0;
  for (const far of [false,true]) {
    const z = (far && g.far) || g;
    for (const offset of [2*(181*30+40),2*(181*80+90),2*(181*145+22)]) {
      for (const index of [offset,offset+1]) {
        function sample(n,other=far) {
          if (n>20) return sample(40-n,!other);
          if (n<0) return (1-w)*sample(1,other)+w*sample(1,!other);
          if (n===0) return 1.5*base[index]-.25*(sample(-1,other)+sample(1,other));
          const v=e.control(base,shape,n);
          return ((other && v.far) || v)[index];
        }
        const pred = basis.reduce((a,b,j) => a + b*sample(k+j-1)/6, 0);
        err = Math.max(err,Math.abs(pred-z[index]));
      }
    }
  }
  return err;
}

function verify(e) {
  assert.deepEqual(e.sides,[45,67.5]);
  const shapes = [0, 12, 25, 50, 100];
  const pitches = [-90, -56, -42.15, -24.5, -4.5, 0, 4.5, 22.5, 24.5, 42.15, 90];
  const lons = [-176.9, -143.7, -94.4, -56.3, -21.2, -1.75, 1.55, 24.1, 77.2, 103.5, 145.4, 178.5];
  const lats = [-89.84, -73.61, -67.35, -49.16, -31.9, -9.91, 1.2, 22.1, 45.18, 64.4, 75.25, 89.86];
  let triangles = 0, pairs = 0, maxUV = 0, maxChord = 0;
  for (const shape of shapes) for (const tilt of pitches) {
    const g = e.projection({shape, tilt});
    triangles += checkOrientation(g) + checkOrientation(g.far || g);
    for (const lon of lons) for (const lat of lats) {
      const uv = e.project(lon,lat,g);
      maxUV = Math.max(maxUV,distance(uv,interpolate(e,g,lon,lat)));
      const picked = e.unproject(...uv,g);
      assert(picked, 'Failed pick at ' + [shape,tilt,lon,lat]);
      const world = e.tiltRay(...picked,tilt);
      maxChord = Math.max(maxChord,distance(ray(lon,lat),ray(...e.tiltRay(...world,-tilt))));
      pairs++;
    }
  }
  assert(maxUV < 1e-12 && maxChord < 1e-6);
  console.log({views: shapes.length*pitches.length, triangles, pairs, maxUV, maxChord});
  const checks = shapes.flatMap(shape => [0,.125,4.5,6.3,8.9,42.15,89.2,90]
    .map(p => pitchCheck(e,shape,p)));
  const maxSplineError = Math.max(...checks);
  assert(maxSplineError < 1e-6);
  console.log({splineViews:checks.length,maxSplineError});

  const g = e.projection({shape:0, tilt:0});
  const rect = e.projection({shape:100, tilt:0});
  assert(distance(e.project(180,45,rect),[1,0]) < 1e-6);
  assert(distance(e.project(180,67.5,g),[.5,0]) < 1e-6);
  assert(distance(e.project(120.75,35.2,g),[.775865738,.285412801]) < 1e-6);
  const t = e.projection({shape:0, tilt:42.15});
  assert(distance(e.project(...e.tiltRay(120.75,35.2,-42.15),t),[.668787136,.265726888]) < 1e-6);
  console.table([[10.75,30.2],[158.75,30.2],[113.75,60.2],[85.75,80.2]]
    .map(p => distortion(g,...p).map(x => +x.toFixed(4)))
    .map(([lon,lat,area,ratio]) => ({lon,lat,area,ratio})));
}

module.exports = {readEngine, verify};
if (require.main === module) verify(readEngine());
