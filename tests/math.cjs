// Run with Node.js 22+. No network, WebGL, or third-party packages needed.
// For the previous mesh and its tests, check out commit 6dd7af5.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const D = Math.PI / 180;
const M = 216, N = 176, Q = (M + 1) * (N + 1);
const clamp = x => Math.min(1, Math.max(0, x));
const distance = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
const ray = (a, b) => [Math.cos(b*D)*Math.sin(a*D), Math.sin(b*D), Math.cos(b*D)*Math.cos(a*D)];

function readEngine(dir = root) {
  const source = ['assets.js', 'projection.js']
    .map(file => fs.readFileSync(path.join(dir, file), 'utf8')).join('\n');
  const e = Function(source + '\nreturn {trialSheet, trialPick, trialProject, trialArcGain, rectangleExitWeights};')();
  // Vector illustrations use relative longitude and both banks of the cut.
  e.projection = ({shape, tilt = 0}) => {
    assert(shape === 0 || shape === 100);
    return {front:0, tilt, rect:shape === 100};
  };
  e.project = (lon, lat, o) => {
    if (Math.abs(lon) === 180) {
      if (!o.tilt && Math.abs(lat) === 67.5) return [.5, lat > 0 ? 0 : 1];
      lon -= Math.sign(lon)*1e-6;
    }
    return e.trialProject(lon, lat, o);
  };
  return e;
}

function verifyRays(sheet) {
  const {verts:v, indices} = sheet;
  assert.equal(v.length, 4*Q*5);
  assert.equal(indices.length, 4*M*(2*N-1)*3);
  // Map the slit disk through stereographic coordinates. Split its angular
  // sampling at the ray that lands on the rectangular corner (180°, 45°).
  const a = Math.tan(56.25*D), c = Math.asin(a*(Math.SQRT2-1)), k = Math.round(2*c*M/Math.PI);
  let maxError = 0;
  for (let j=0; j<=N; j++) for (let i=0; i<=M; i++) {
    const s=j/N, r=s*(.49+.51*s), b=1-r*r;
    const theta = i<=k ? c*i/k : c+(Math.PI/2-c)*(i-k)/(M-k);
    const u=r*Math.cos(theta), w=r*Math.sin(theta), f=b*b+4*w*w, h=4*a*a*r*r;
    const x=4*a*u*b/(f+h), y=4*a*w*(1+r*r)/(f+h), z=(f-h)/(f+h);
    for (let side=0; side<4; side++) {
      const p=5*(side*Q+j*(M+1)+i);
      maxError = Math.max(maxError, Math.hypot(v[p+2]-(side&1?-x:x), v[p+3]-(side&2?-y:y), v[p+4]-z));
    }
  }
  assert(maxError < 1e-6, 'Incorrect camera rays: '+maxError);
  return maxError;
}

function verifyMesh(e, rect, tilt) {
  const {verts:v, indices:I, basis:B, rimArc:R} = e.trialSheet(rect);
  const t=clamp((Math.abs(tilt)-10)/50), arc=rect ? 1-t**3*(10-15*t+6*t*t) : 0;
  assert(Math.abs(e.trialArcGain(rect,tilt)-arc)<1e-12);
  assert.equal(e.trialArcGain(rect,tilt,{wrap:1}),0);
  const s=clamp((Math.abs(tilt)-60)/13), w=s*s*(3-2*s), q=2*Math.sign(tilt)*Math.cos(tilt*D);
  if (rect) assert(distance(e.rectangleExitWeights(tilt,16/9,1),[w,w*q,w*q*q])<1e-12);
  const X=new Float64Array(4*Q), Y=new Float64Array(4*Q);
  for (let i=0; i<4*Q; i++) {
    const dx=rect ? arc*R[4*i+2]+w*(B[3*i]+q*B[3*i+1]+q*q*B[3*i+2]) : 0;
    X[i]=v[5*i]+dx;
    Y[i]=v[5*i+1]+(rect ? arc*R[4*i+3] : 0);
  }
  // Reflected quadrants reverse winding. The collapsed first ring must
  // emit a triangle fan, never the degenerate half of each quad.
  let minArea=Infinity, total=0;
  for (let i=0; i<I.length; i+=3) {
    const a=I[i], b=I[i+1], c=I[i+2], side=Math.floor(a/Q);
    const det=(X[b]-X[a])*(Y[c]-Y[a])-(X[c]-X[a])*(Y[b]-Y[a]);
    const area=(side===1 || side===2 ? -det : det)/2;
    minArea=Math.min(area,minArea);
    total+=area;
  }
  assert(minArea>0, 'Fold or degenerate triangle at '+tilt+'°: '+minArea);
  assert(rect ? Math.abs(total-4)<1e-5 : total>3 && total<3.5, 'Area: '+total);
  return minArea;
}

function verifyCoordinates(e, rect) {
  let count=0, maxError=0;
  const o={front:150,tilt:0,rect};
  assert.equal(e.trialPick(-.01,.5,o),null);
  assert.equal(!!e.trialPick(.02,.02,o),rect);
  for (const sign of [-1,1]) {
    assert(distance(e.trialProject(150,sign*90,o),[.5,.5-.4*sign])<1e-5);
    assert(distance(ray(...e.trialPick(.5+.5*sign,.5,o)),ray(-30,0))<1e-6);
  }
  for (const tilt of [-90,-73,-66,-45,-24,-22.5,-10,0,10,22.5,24,45,66,73,90]) {
    o.tilt=tilt;
    assert(distance(ray(...e.trialPick(.5,.5,o)),ray(o.front,tilt))<1e-9);
    for (const a of [-176.9,-143.7,-94.4,-56.3,-21.2,-1.75,1.55,24.1,77.2,103.5,145.4,178.5])
      for (const b of [-89.84,-73.61,-67.35,-49.16,-31.9,-9.91,1.2,22.1,45.18,64.4,75.25,89.86]) {
        const lon=o.front+a, uv=e.trialProject(lon,b,o);
        assert(uv, 'Missing projection at '+[rect,tilt,a,b]);
        const world=e.trialPick(...uv,o);
        assert(world, 'Missing inverse at '+[rect,tilt,a,b]);
        maxError=Math.max(maxError,distance(ray(...world),ray(lon,b)));
        count++;
      }
  }
  assert(maxError<1e-6, 'Round-trip chord error: '+maxError);
  return {count,maxError};
}

function verifyInterpolation(e) {
  // The level rectangle has no azimuth correction. Construct points in
  // the interior of real draw triangles without using either search path.
  const o={front:0,tilt:0,rect:true};
  const {verts:v, indices:I, rimArc:R}=e.trialSheet(true);
  let maxError=0;
  for (let i=0; i<I.length; i+=3*101) {
    const p=[0,0,0,0,0];
    for (const [j,weight] of [[I[i],.2],[I[i+1],.3],[I[i+2],.5]]) {
      for (let k=0; k<5; k++) p[k]+=weight*v[5*j+k];
      p[0]+=weight*R[4*j+2];
      p[1]+=weight*R[4*j+3];
    }
    const [x,y,X,Y,Z]=p, length=Math.hypot(X,Y,Z);
    const hit=e.trialPick((1+x)/2,(1-y)/2,o);
    assert(hit, 'Missing triangle '+i/3);
    maxError=Math.max(maxError,distance(ray(...hit),[X/length,Y/length,Z/length]));
  }
  assert(maxError<1e-8, 'Barycentric interpolation error: '+maxError);
  return maxError;
}

function verifyGlide(e) {
  // A 4° object should expand gradually on a pan across either shoulder.
  // A dip followed by a rapid rebound makes buildings appear to breathe.
  let drop=0, levelDrop=0, step=0, ripple=0;
  for (const lat of [-22.5,-16,-11.25,-5,0,5,11.25,16,22.5]) for (const side of [-1,1]) {
    const span=lon=>{
      const o={front:-side*lon,tilt:0,rect:true};
      return e.trialProject(2,lat,o)[0]-e.trialProject(-2,lat,o)[0];
    };
    let peak=0;
    for (let lon=35; lon<=105; lon+=.5) {
      const a=span(lon), lo=span(lon-5), hi=span(lon+5);
      assert(a>0);
      peak=Math.max(peak,a);
      drop=Math.max(drop,1-a/peak);
      if (!lat) levelDrop=Math.max(levelDrop,1-a/peak);
      step=Math.max(step,Math.abs(hi/a-1));
      ripple=Math.max(ripple,Math.abs(hi+lo-2*a)/a);
    }
  }
  assert(levelDrop<.001 && drop<.005 && step<.032 && ripple<.009);
  return {levelDrop,drop,step,ripple};
}

function verify(e) {
  for (const rect of [false,true]) {
    const rayError=verifyRays(e.trialSheet(rect));
    const tilts=rect ? [0,-22.5,37.2,60,-65,65,-73,73,-90,90] : [0];
    const minArea=Math.min(...tilts.map(tilt=>verifyMesh(e,rect,tilt)));
    console.log({rect,rayError,minArea,...verifyCoordinates(e,rect)});
  }
  console.log('Barycentric interpolation error',verifyInterpolation(e));
  console.log('Horizontal motion',verifyGlide(e));
}

module.exports = {readEngine, verify};
if (require.main === module) verify(readEngine());
