function readMesh(key){const s=atob(packed[key]), a=new Uint8Array(s.length); for(let k=0;k<a.length;k++) a[k]=s.charCodeAt(k);delete packed[key];return new Float32Array(a.buffer)}
// All angles use degrees. yaw increases to the viewer's right, pitch upward.
// A point in the panorama is a viewing ray from the centre of the sphere.
const PI=Math.PI, D=PI/180, H=PI*9/16;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const turn=x=>x-360*Math.floor((x+180)/360);
const original=readMesh('GRID');
const legacy=readMesh('BASE');
const gridRim=readMesh('GRIDRIM');
const softRim=readMesh('SOFTRIM');
const levelRef=readMesh('SOFT');
// Match the reference silhouette along constant x-y diagonals. For the
// round end use the same outline as before redistributing samples on it.
// From 25% onwards the reference is the rim blended with the rectangle.
function roundCorners(g,rim,t,other=null){
  if(t<=0||t>=1)return;
  const H=Math.PI*9/16,W=Math.PI;
  let lo=-W,hi=-W,y0=0,y1=0,k=0;
  let offsets=new Float64Array(136), next=new Float64Array(136);
  for(let j=1;j<135;j++){
    const p=(j*181+180)*2,d=g[p+1]-g[p];
    while(hi<d&&k<=136){
      lo=hi;y0=y1;
      if(k<136){
        // The two short tables contain just one point per boundary row.
        const q=other?2*k:2*(k*181+180);
        y1=(1-t)*rim[q+1]+t*(other?other[q+1]:H);
        hi=y1-((1-t)*rim[q]+t*(other?other[q]:W));
      }else{hi=H;y1=H}
      k++;
    }
    offsets[j]=y0+(y1-y0)*(d-lo)/(hi-lo)-g[p+1];
  }
  // A cut passes a corner at 45°. Diffuse the edge displacement before
  // propagating it inward, so no crease follows that parallel across the map.
  for(let i=180;i>135;i--){
    const u=(i-135)/45,weight=u*u*u;
    for(let j=1;j<135;j++){
      const delta=offsets[j]*weight,idx=(j*181+i)*2;
      g[idx]+=delta;g[idx+1]+=delta;
    }
    for(let pass=0;pass<5;pass++){
      for(let j=1;j<135;j++)next[j]=(offsets[j-1]+2*offsets[j]+offsets[j+1])*.25;
      [offsets,next]=[next,offsets];
    }
  }
}


// The rounded preset redistributes rays in every row. From 25% on,
// only the outer portion of the level view varies with the slider.
let lastOutline=null;
function baseProjection(o){
 const level=o.rect?100:(o.shape??0);
 if(level===0)return rounded;
 if(level===25)return original;
 if(level===100)return legacy;
 if(lastOutline?.level===level)return lastOutline.g;
 const t=level<25?level/25:(level-25)/75;
 const from=level<25?rounded:original, to=level<25?original:legacy;
 const g=from.slice();
 const whole=level<25;
 for(let j=whole?0:1;j<(whole?181:135);j++){
   for(let k=2*(j*181+(whole?0:46)),end=2*(j*181+181);k<end;k++){
     g[k]=from[k]+(to[k]-from[k])*t;
   }
 }
 if(level>25)roundCorners(g,original,t);
 else roundCorners(g,softRim,t,gridRim);
 lastOutline={level,g};
 return g;
}
// Fill the shared elliptical caps once, including the level view. Match
// azimuth and its radial derivative on the 67.5° boundary. Each sine
// mode has the regular biharmonic form r^n (a + b (r²-1)): the skew
// dies away towards the pole, leaving a single, smooth linear tangent.
function fillCaps(g){
 const cy=g[2*180*181+1],ry=H-cy,rx=g[2*(169*181+90)]*45/11;
 const sin=new Float64Array(180*180),a=new Float64Array(180),b=new Float64Array(180);
 for(let i=1;i<180;i++){
  const k=2*(181*135+i);
  const angle=p=>Math.atan2(g[p]/rx,(cy-g[p+1])/ry)-i*D;
  const edge=angle(k),slope=45*(1.5*edge-2*angle(k+362)+.5*angle(k+724));
  for(let n=1;n<180;n++){
   const s=sin[180*n+i]=Math.sin(n*i*D);
   a[n]+=s*edge/90;
   b[n]+=s*(slope-n*edge)/180;
  }
 }
 const offset=new Float64Array(180);
 for(let j=136;j<180;j++){
  const r=(180-j)/45;
  offset.fill(0);
  for(let n=1,f=r;n<180;n++,f*=r){
   const c=f*(a[n]+b[n]*(r*r-1));
   for(let i=1;i<180;i++)offset[i]+=c*sin[180*n+i];
  }
  for(let i=1;i<180;i++){
   const k=2*(j*181+i),theta=i*D+offset[i];
   g[k]=rx*r*Math.sin(theta);g[k+1]=cy-ry*r*Math.cos(theta);
  }
 }
 const cap=g.subarray(136*362);
 for(const target of [original,legacy])target.set(cap,136*362);
}
// The original table changes vertical scale at 45°. Soften that step
// once, before using the level chart as the reference for tilted rays.
function smoothShoulder(g,src){
 const kernel=new Float64Array(40);
 let norm=1.1;
 for(let k=1;k<kernel.length;k++){
  const z=k/11;
  kernel[k]=Math.exp(-z*z/2)*(1.1-.1*z*z);
  norm+=2*kernel[k];
 }
 for(let j=55;j<123;j++){
  const weight=easeArc((j-55)/19)*easeArc((123-j)/20)/norm;
  for(let i=0;i<139;i++){
   const gain=weight*easeArc((139-i)/44),b=362*j+2*i;
   for(let d=b;d<=b+1;d++){
    let delta=0;
    for(let k=1;k<kernel.length;k++)delta+=kernel[k]*(src[d-362*k]+src[d+362*k]-2*src[d]);
    g[d]+=gain*delta;
   }
  }
 }
}
// As the viewer looks straight up/down, circles through the centre should
// have the same radius in every direction. Use azimuthal equidistant
// coordinates in the local camera frame. Mesh units are already isotropic
// on the 16:9 chart. Leave the original silhouette and both end caps intact.
function centrePatch(){
 const patch=[];
 for(let j=0;j<135;j++)for(let i=0;i<68;i++){
  const a=i*D,b=j*.5*D;
  const x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b);
  const s=Math.hypot(x,y),r=Math.atan2(s,z);
  if(r>=67*D)break;
  const t=clamp((r/D-46)/21,0,1);
  const fade=1-t*t*t*(10+t*(6*t-15));
  const scale=s ? .89*r/s : .89;
  patch.push(2*(181*j+i),x*scale,y*scale,fade);
 }
 const targets=new Float64Array(patch);
 return (mesh,weight)=>{
  for(let k=0;k<targets.length;k+=4){
   const i=targets[k],w=targets[k+3]*weight;
   mesh[i]+=(targets[k+1]-mesh[i])*w;
   mesh[i+1]+=(targets[k+2]-mesh[i+1])*w;
  }
 };
}
const easeArc=n=>{const t=clamp(n,0,1);return t*t*(3-2*t)};
const transitionReference=levelRef.slice();
smoothShoulder(levelRef,transitionReference);
fillCaps(levelRef);
transitionReference.set(levelRef.subarray(136*362),136*362);
// Loosen the compressed parallels near the rear cut. Move along the rim,
// leaving its endpoints, the whole meridian at the front and the horizon fixed.
function easeSeam(mesh,weight){
 if(!weight)return;
 const shifts=new Float64Array(135);
 for(let j=1;j<135;j++){
  const reach=weight>0?easeArc(j/18)*(1-.52*easeArc((j-75)/60)):easeArc((j-84)/34);
  shifts[j]=22*weight*Math.sin(j*PI/135)*reach;
 }
 for(let i=55;i<=180;i++){
  const f=(i/180)**(weight>0?5:9);
  // Sweep away from the source rows so that no sample is shifted twice.
  for(let row=1;row<135;row++){
   const j=weight>0?135-row:row;
   const k=2*(181*j+i),s=shifts[j]*f,a=Math.floor(s),b=k-362*a;
   mesh[k]=mesh[b]+(mesh[b-362]-mesh[b])*(s-a);
   mesh[k+1]=mesh[b+1]+(mesh[b-361]-mesh[b+1])*(s-a);
  }
 }
}
// Match both position and slope across the middle band's shoulders.
function fairMeridians(mesh,strength){
 for(let i=1;i<125;i++){
  const weight=strength*easeArc((125-i)/52);
  const a=2*(181*48+i),b=a+72*362;
  const m=36*(mesh[a+362]-mesh[a-362]),n=36*(mesh[b+362]-mesh[b-362]);
  for(let j=1;j<72;j++){
   const k=a+j*362,t=j/72,u=1-t;
   const target=mesh[a]+(mesh[b]-mesh[a])*t*t*(3-2*t)+t*u*(u*m-t*n);
   mesh[k]+=weight*(target-mesh[k]);
  }
 }
}
// Sin/cosine tables shared by the cut, the polar band and the renderer.
const lonCos=Float64Array.from({length:181},(_,i)=>Math.cos(i*D));
const lonSin=Float64Array.from({length:181},(_,i)=>Math.sin(i*D));
// Measure a tilted parallel in the actual mesh. Fit its two intercepts
// and width with an ellipse, including the open arc at the cut. Spread
// the radial correction through the adjacent photographic rays as well.
function easeRing(mesh,pitch,lat,width,strength){
 if(!strength)return;
 const xs=new Float64Array(181),ys=new Float64Array(181);
 let rx=0;
 for(let a=0;a<=180;a++){
  const [x,y]=project(...tiltRay(a,lat,-pitch),mesh);
  xs[a]=Math.abs(x-.5)*(2*PI);ys[a]=(.5-y)*(2*H);
  rx=Math.max(rx,xs[a]);
 }
 const cut=xs[180]/rx;
 strength*=easeArc((.98-cut)/.46);
 // The two sides of the cut meet at 67.5°. Round the change of slope
 // in the ellipse fit only, keeping the actual rim at its true position.
 const tip=2*(135*181+180)+1;
 const bend=(2*mesh[tip]-mesh[tip-724]-mesh[tip+724])*.25
   *Math.max(0,1-Math.abs(pitch+lat-67.5)/1.5)**3;
 const ry=(ys[180]-bend-ys[0])/(1+Math.sqrt(1-cut*cut)),cy=ys[0]+ry;
 const ellipse={rx,ry,cy};
 if(!strength)return ellipse;
 const end=PI-Math.asin(cut),scale=120/end;
 let src=new Float64Array(121),tmp=new Float64Array(121);
 let prev=0,last=0;
 for(let a=1;a<=180;a++){
  const x=xs[a]/rx,y=(cy-ys[a])/ry,angle=Math.atan2(x,y)*scale;
  const err=1/Math.hypot(x,y)-1;
  for(let j=Math.floor(prev)+1;j<=angle&&j<120;j++)src[j]=last+(err-last)*(j-prev)/(angle-prev);
  prev=angle;last=err;
 }
 for(let pass=0;pass<7;pass++){
  for(let j=1;j<120;j++)tmp[j]=(src[j-1]+2*src[j]+src[j+1])*.25;
  [tmp,src]=[src,tmp];
 }
 for(let j=1;j<180;j++)for(let i=1;i<180;i++){
  const k=2*(181*j+i),x=mesh[k],y=mesh[k+1],u=x/rx,v=(cy-y)/ry;
  const r2=u*u+v*v;
  if(r2>=(1+width)**2||r2<=(1-width)**2)continue;
  const angle=Math.atan2(u,v)*scale;
  if(angle>=120)continue;
  const n=Math.floor(angle),err=src[n]+(angle-n)*(src[n+1]-src[n]);
  const f=strength*easeArc(1-Math.abs(Math.sqrt(r2)-1)/width)
    *easeArc((180-i)/4)*easeArc((H-y)/.04)*easeArc(y/.28);
  mesh[k]+=x*f*err;
  mesh[k+1]+=(y-cy)*f*err;
 }
 return ellipse;
}
// Fit the whole visible polar band as a continuous family of ellipses.
// Bearing varies smoothly with distance to the pole, including points
// between the guide circles. The cut remains on the original rim.
function fairCap(mesh,pitch,small,large,roundness){
 const weight=easeArc((pitch-5)/(13+3*roundness))*easeArc((43+2*roundness-pitch)/(16+8*roundness));
 if(!weight||!small||!large)return;
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D);
 const bend=.55+(23-pitch)*.019;
 for(let j=1;j<=180;j++){
  const c=Math.cos(.5*j*D),s=Math.sin(.5*j*D);
  for(let i=0;i<=180;i++){
   const z=c*lonCos[i],up=s*cp+z*sp;
   if(up<.32)continue;
   const r=Math.acos(clamp(up,-1,1)),q=r/(45*D);
   const k=2*(j*181+i),x=mesh[k],y=mesh[k+1];
   const forward=z*cp-s*sp;
   const f=weight*easeArc((1.5-q)/.5)*easeArc(y/.31)*easeArc((H-y)/.25)*easeArc((forward+.61)/.5)
    *easeArc((180-i+Math.max(j-135,0))/12);
   if(f===0)continue;
   // Radius q is 1/2 at the inner gold circle and 1 at the outer.
   // Interpolate scale in q² so the tangent at the pole stays smooth.
   const t=(q*q-.25)/.75;
   const rx=(2*small.rx*(1-t)+large.rx*t)*q;
   const ry=(2*small.ry*(1-t)+large.ry*t)*q;
   const cy=small.cy+(large.cy-small.cy)*t;
   const a=Math.atan2(c*lonSin[i],forward);
   const bow=bend-.005*(18.5-pitch)*easeArc((q-.45)/.6)*roundness;
   const theta=a-q*(bow+.18*(1-q)**2+.045*forward)*Math.sin(a)/(1+.43*q*Math.cos(a));
   const px=i===0||i===180?0:rx*Math.sin(theta),py=cy-ry*Math.cos(theta);
   mesh[k]+=f*(px-x);mesh[k+1]+=f*(py-y);
  }
 }
}
// A Gaussian with a second-derivative correction smooths local bends
// without flattening the broad arcs. Sample both ways using even reflection
// for the horizontal coordinate and odd reflection for the vertical one.
function fairSpan(mesh,amount){
 if(!amount)return;
 const src=mesh.slice();
 for(let j=1;j<160;j++){
  const f=amount*easeArc((160-j)/45)*easeArc(j/35);
  for(let i=0;i<180;i++){
   const k=2*(j*181+i);
   let dx=0,dy=0;
   for(let n=1;n<=10;n++){
    const row=j+6*n,l=k-362*6*n;
    const a=l<0?(6*n-j)*362+2*i:l;
    const b=row>180?(360-row)*362+2*(180-i):k+362*6*n;
    const w=spanWeights[n];
    dx+=w*(src[a]+(row>180?-src[b]:src[b])-2*src[k]);
    dy+=w*((l<0?-src[a+1]:src[a+1])+src[b+1]-2*src[k+1]);
   }
   const w=f*easeArc((180-i)/58);
   mesh[k]+=dx*w;mesh[k+1]+=dy*w;
  }
 }
}
const spanWeights=Float64Array.from({length:11},(_,n)=>{
 const r=n/3.2;
 return (3-r*r)*Math.exp(-.5*r*r)/(6.4*Math.sqrt(2*PI));
});
// Sample across the camera horizon instead of fitting the two sides
// independently. A partially compensated Gaussian suppresses short
// ripples while retaining the long bows. The vertical unit is 0.5°.
function fairWeights(step,radius){
 const count=Math.ceil(5.35*radius/step);
 const masks=[];
 for(let phase=0;phase<step;phase++){
  const a=new Float64Array(2*count+1);
  let sum=0;
  for(let i=-count;i<=count;i++){
   const z=(i*step-phase)/radius;
   a[count+i]=(3-.75*z*z)*Math.exp(-.5*z*z);
   sum+=a[count+i];
  }
  masks.push(a.map(v=>v/sum));
 }
 return {masks,count};
}
const beltX=fairWeights(5,19),beltY=fairWeights(8,16);
const beltSeam=Float64Array.from({length:181},(_,i)=>(i/180)**5);
function fairBelt(near,far,pitch,strength){
 if(!strength)return;
 const limit=128,origin=limit/8+beltY.count;
 const rows=new Float64Array((origin*2+1)*362);
 for(let j=-origin*8;j<=origin*8;j+=8){
  const g=j<0?far:near,base=Math.min(176,Math.abs(j))*362,sign=j<0?-1:1;
  const row=362*(origin+j/8);
  for(let i=0;i<180;i++){
   // Reflect at the centreline and extend through the cut with the
   // same slope. Only the original mesh is sampled on this pass.
   const w=beltX.masks[i%5],start=i-i%5-5*beltX.count;
   let x=0,y=0;
   for(let n=0;n<w.length;n++){
    const t=start+5*n,k=base+2*(t>180?360-t:Math.abs(t));
    x+=w[n]*(t<0?-g[k]:t>180?2*g[base+360]-g[k]:g[k]);
    y+=w[n]*(t>180?2*g[base+361]-g[k+1]:g[k+1]);
   }
   rows[row+2*i]=x;rows[row+2*i+1]=sign*y;
  }
  rows[row+360]=g[base+360];rows[row+361]=sign*g[base+361];
 }
 // Centre the shared row before moving the cut in liftRim. Distribute
 // its residual on both sides rather than snapping a single row.
 const bias=new Float64Array(181);
 for(let i=0;i<=180;i++){
  const w=beltY.masks[0];
  for(let n=0;n<w.length;n++)bias[i]+=w[n]*rows[(origin-beltY.count+n)*362+2*i+1];
 }
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D);
 const edge=Float64Array.from({length:136},(_,j)=>near[j*362+360]);
 const rim=Float64Array.from({length:136},(_,j)=>near[j*362+361]);
 for(let j=-limit;j<=limit;j++){
  const v=Math.floor(j/8),w=beltY.masks[j-8*v];
  const first=(origin+v-beltY.count)*362;
  const sign=j<0?-1:1,g=sign<0?far:near;
  const b=Math.exp(-((j/45)**2)),c=cp*Math.sin(j*.5*D),s=sp*Math.cos(j*.5*D);
  const roll=strength*easeArc((limit-Math.abs(j))/40);
  let offset=0;
  const slope=easeArc(Math.abs(j)/68);
  for(let i=180;i>0;i--){
   const k=2*(Math.abs(j)*181+i);
   let x=0,y=-b*bias[i];
   for(let n=0,r=first+2*i;n<w.length;n++,r+=362){
    x+=w[n]*rows[r];y+=w[n]*rows[r+1];
   }
   const lat=c+s*lonCos[i];
   const blend=roll*easeArc((.7-lat)/.20)*easeArc((lat+.94)/.17)*easeArc(i/38);
   const X=g[k]+blend*(x-g[k]),Y=g[k+1]+blend*(sign*y-g[k+1]);
   if(i===180){
    // Project back onto the slider's exact outline. The direction
    // becomes diagonal near the corners to avoid grazing the rim.
    const d=Y-X*slope;
    let l=0,h=135;
    while(h-l>1){
     const m=(l+h)>>1;
     if(rim[m]-slope*edge[m]<d)l=m;else h=m;
    }
    const dx=edge[h]-edge[l];
    offset=edge[l]+dx*(d-rim[l]+slope*edge[l])/(rim[h]-rim[l]-slope*dx)-X;
   }
   g[k]=X+offset*beltSeam[i];
   g[k+1]=Y+slope*offset*beltSeam[i];
   if(!j){far[k]=g[k];g[k+1]=far[k+1]=0}
  }
 }
}

// A single monotone profile distributes the lift across the shoulder.
// Its two ends still have weights 0 and 1. A separate, steep upturn at
// the last few columns would put an S bend into the lower parallels.
const rimRise=Float64Array.from({length:181},(_,i)=>(i/180)**6.5*easeArc((i-70)/55));
// Reparameterise the last part of each open arc along the surface.
// Move samples along a column, including across the shared camera row,
// so the back cut follows the same outline and no extra rays get cropped.
function liftRim(near,far,strength){
 if(!strength)return;
 for(let j=-48;j<=128;j++){
  const lat=j*.5;
  const gain=strength*easeArc((lat+24)/22)*easeArc((64-lat)/18);
  const shift=gain*(4.3+2.4*easeArc((14-lat)/15)+2.6*easeArc((lat-19)/16));
  for(let i=71;i<=180;i++){
   const s=j+shift*rimRise[i];
   const src=s>=0?near:far,k=2*(181*Math.floor(Math.abs(s))+i);
   const t=Math.abs(s)%1,idx=2*(181*Math.abs(j)+i),dst=j<0?far:near;
   dst[idx]=src[k]+t*(src[k+362]-src[k]);
   dst[idx+1]=(j<0&&s>=0?-1:1)*(src[k+1]+t*(src[k+363]-src[k+1]));
   if(j===0){far[idx]=near[idx];far[idx+1]=-near[idx+1]}
  }
 }
}
// Keep a single broad shoulder in the meridians facing the far pole.
// Work at geographic latitude, not chart rows: after a tilt one
// continuous longitude can pass through a wide range of chart columns.
function softenFan(far,pitch,strength){
 if(!strength)return;
 const samples=new Float64Array(91*4);
 for(let i=0;i<=90;i++){
  const width=lat=>2*PI*(project(...tiltRay(i,-lat,-pitch),far)[0]-.5);
  const s=easeArc((i-15)/30),peak=34-7*s,gain=i*D*(.069-.014*s);
  const a=width(0),b=gain*2/peak,c=-gain/(peak*peak);
  const d=width(80)*.94-(a+80*(b+c*80));
  samples.set([a,b,c,d],4*i);
 }
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D);
 for(let j=1;j<180;j++){
  const v=Math.sin(j*.5*D),u=Math.cos(j*.5*D);
  for(let i=1;i<180;i++){
   const z=u*lonCos[i],front=z*cp+v*sp;
   if(front<=0)continue;
   const lat=Math.asin(clamp(v*cp-z*sp,-1,1))/D;
   if(lat<=0||lat>=87)continue;
   const a=Math.atan2(u*lonSin[i],front)/D;
   if(a>=90)continue;
   const f=strength*easeArc(lat/19)*easeArc((87-lat)/23)*easeArc((90-a)/45);
   const h=4*Math.floor(a),t=a-Math.floor(a),c=samples,q=(lat/80)**6;
   const x=c[h]+lat*(c[h+1]+lat*c[h+2])+q*c[h+3];
   const y=c[h+4]+lat*(c[h+5]+lat*c[h+6])+q*c[h+7];
   const k=2*(181*j+i);
   far[k]+=f*(x+t*(y-x)-far[k]);
  }
 }
}
// A camera pitch moves rays through many chart rows and longitudes at
// once. Smooth in a common azimuthal plane so adjacent rays receive the
// same treatment regardless of the direction in which they travel.
// The partly compensated Gaussian preserves the broad arcs. Mirror
// through the two axes and taper before reaching either end of the cut.
function frontOffsets(src){
 const n=161,m=54,weights=new Float64Array(2*m+1);
 let sum=0;
 for(let k=-m;k<=m;k++){
  const t=k/15;
  sum+=weights[k+m]=(1+.32*(1-t*t))*Math.exp(-.5*t*t);
 }
 let p=new Float64Array(2*n*n),q=new Float64Array(p.length);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const r=Math.hypot(i,j),s=r?Math.sin(r*D)/r:0;
  const a=Math.atan2(i*s,Math.cos(r*D)),b=Math.asin(clamp(j*s,-1,1));
  const [x,y]=project(a/D,b/D,src),k=2*(n*j+i);
  p[k]=i?(x-.5)*2*PI:0;p[k+1]=j?(.5-y)*2*H:0;
 }
 // A sliding horizontal pass followed by a vertical one. Only samples
 // within 106° of the centre are needed, plus the kernel's support.
 for(let pass=0;pass<2;pass++){
  for(let j=0;j<(pass?107:n);j++)for(let i=0;i<=106;i++){
   let x=0,y=0;
   for(let k=-m;k<=m;k++){
    const u=pass?i:i+k,v=pass?j+k:j,w=weights[k+m];
    const r=2*(n*Math.abs(v)+Math.abs(u));
    x+=w*(u<0?-p[r]:p[r]);y+=w*(v<0?-p[r+1]:p[r+1]);
   }
   const idx=2*(n*j+i);
   q[idx]=x/sum;q[idx+1]=y/sum;
  }
  [p,q]=[q,p];
 }
 const out=new Float32Array(src.length);
 for(let j=0;j<180;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D);
  for(let i=0;i<=180;i++){
   const r=Math.acos(clamp(c*lonCos[i],-1,1));
   if(r>=106*D)break;
   if(r<=8*D)continue;
   const scale=r/(D*Math.sin(r)),u=c*lonSin[i]*scale,v=s*scale;
   const a=Math.floor(u),b=Math.floor(v);
   const fade=easeArc((106-r/D)/26)*easeArc((r/D-8)/22)*easeArc((180-j)/51);
   for(let d=0;d<2;d++){
    const k=2*(j*181+i)+d,l=2*(n*b+a)+d;
    const x=p[l]+(u-a)*(p[l+2]-p[l]);
    const y=p[l+2*n]+(u-a)*(p[l+2*n+2]-p[l+2*n]);
    if(d?j:i&&i!==180)out[k]=fade*(x+(v-b)*(y-x)-src[k]);
   }
  }
 }
 return out;
}
// Filtering is linear, so cache the two endpoint fields for the entire
// drag. No convolution or frame history is needed while the user rotates.
const centre=centrePatch();
const offsetCache=new WeakMap();
function prepareFront(src){
 if(offsetCache.has(src))return offsetCache.get(src);
 const upright=src.slice();
 centre(upright,1);
 const offsets=[frontOffsets(src),frontOffsets(upright)];
 offsetCache.set(src,offsets);
 return offsets;
}
function smoothFront(mesh,pitch,t,shape=0){
 const gain=easeArc(pitch/22)*(1-.38*easeArc((pitch-73)/17));
 if(!gain)return;
 // Match the same slider weights used by baseProjection. The rectangular
 // and transition views retain their original reference and offsets.
 const f=Math.min(shape/25,1);
 function apply(src,weight){
  if(!weight)return;
  const [level,upright]=prepareFront(src);
  const a=weight*(1-t),b=weight*t;
  for(let k=0;k<mesh.length;k++)mesh[k]+=a*level[k]+b*upright[k];
 }
 apply(levelRef,gain*(1-f));
 apply(transitionReference,gain*f);
}

// Distribute the adjustment across neighbouring arcs near the closing
// oval. This is a short Gaussian along the chart diagonal (one degree
// vertically for two horizontally). Filter displacement only, keeping
// the original outline and cap fixed.
const spread=Float64Array.from({length:13},(_,k)=>Math.exp(-((k-6)**2)/8));
const normal=spread.reduce((a,b)=>a+b);
function spreadOpening(mesh,src,cp,sp,pitch){
 const diff=new Float32Array(mesh.length);
 for(let k=0;k<diff.length;k++)diff[k]=mesh[k]-src[k];
 for(let j=28;j<135;j++){
  const c=sp*Math.cos(j*.5*D),s=cp*Math.sin(j*.5*D);
  for(let i=60;i<180;i++){
   const edge=Math.asin(clamp(s+c*lonCos[i],-1,1))/D+pitch;
   const f=easeArc((180-i)/38)*easeArc((edge-52)/9)*easeArc((135-j)/8);
   if(!f)continue;
   const k=2*(181*j+i);
   let x=0,y=0;
   for(let n=-6;n<=6;n++){
    if(i-2*n>=180)continue;
    const a=k+n*720,w=spread[n+6];
    x+=w*diff[a];y+=w*diff[a+1];
   }
   mesh[k]+=f*(x/normal-diff[k]);
   mesh[k+1]+=f*(y/normal-diff[k+1]);
  }
 }
}
// A family of parabolas x(y), one for each parallel meeting the open
// seam. Each joins its original position on the outline to the interior
// with a matching tangent. Shorten the fit as the two ends come together.
// The correction slides photographic rays along their meridians so it
// doesn't introduce a sideways bend in a crossing line.
function fairOpening(mesh,pitch,strength){
 if(!strength)return;
 const fit=new Float64Array(133*5);
 for(let j=50;j<=132;j++){
  const k=2*(181*j+180),x=mesh[k],y=mesh[k+1],lat=j/2-pitch;
  const end=128+43*easeArc((j/2-57)/9);
  const sample=a=>project(...tiltRay(a,lat,-pitch),mesh);
  const [u,v]=sample(end),[u1,v1]=sample(end-4),[u2,v2]=sample(end+4);
  const dx=PI*(2*u-1)-x,dy=H*(1-2*v)-y;
  const slope=(u1-u2)*PI/((v2-v1)*H);
  fit.set([x,y,dy,dx,dx-slope*dy],5*j);
 }
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D),bound=Math.tan(52*D);
 const src=mesh.slice();
 for(let j=1;j<135;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D);
  for(let i=68;i<180;i++){
   const z=c*lonCos[i],forward=z*cp-s*sp;
   if(forward>=0||c*lonSin[i]>-forward*bound)continue;
   const edge=Math.asin(clamp(s*cp+z*sp,-1,1))/D+pitch;
   const w=strength*easeArc((edge-25)/15)*easeArc((66-edge)/2);
   if(!w)continue;
   const base=Math.floor(2*edge),l=5*base,t=2*edge-base;
   const val=o=>fit[l+o]+t*(fit[l+o+5]-fit[l+o]);
   const k=2*(181*j+i),h=val(2),p=(src[k+1]-val(1))/h;
   if(p>=1||p<=0)continue;
   const q=val(4),dx=val(0)+p*(val(3)+(1-p)*q)-src[k];
   const slope=(val(3)+(1-2*p)*q)/h;
   // Differentiate a geographic meridian in the rotated chart. Intersect
   // its tangent with the fitted parallel, then evaluate the parabola.
   const di=-sp*lonSin[i]/c,dj=2*(cp*c-sp*s*lonCos[i]);
   const a=di*(src[k+2]-src[k-2])+dj*(src[k+362]-src[k-362]);
   const b=di*(src[k+3]-src[k-1])+dj*(src[k+363]-src[k-361]);
   const dy=b*dx/(a-slope*b);
   mesh[k]+=w*(dx+dy*(slope-dy*q/(h*h)));
   mesh[k+1]+=w*dy;
  }
 }
 spreadOpening(mesh,src,cp,sp,pitch);
}
// The lower parallels meet the cut almost horizontally. Fit y(x) only
// near that crossing. Pulling the entire latitude up to a prescribed
// height concentrates too much stretch into the next strip of the photo.
function fairLower(g,pitch,weight){
 if(!weight)return;
 const data=new Float64Array(131*5),end=Math.min(65,88-pitch);
 const full=easeArc((28-pitch)/14),bound=Math.tan(82*D);
 for(let j=12;j<=Math.ceil(2*end);j++){
  const k=2*(181*j+180),x0=g[k],y0=g[k+1],lat=j/2+pitch;
  const sample=a=>project(...tiltRay(a,lat,pitch),g);
  const [u,v]=sample(98),[u1,v1]=sample(93),[u2,v2]=sample(103);
  const dx=PI*(2*u-1)-x0,dy=H*(1-2*v)-y0;
  const q=dy+(v1-v2)*H/((u1-u2)*PI)*dx;
  data.set([x0,y0,dx,dy,q],j*5);
 }
 const sp=Math.sin(pitch*D),cp=Math.cos(pitch*D);
 for(let j=12;j<180;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D);
  for(let i=0;i<180;i++){
   const z=c*lonCos[i],forward=z*cp+s*sp;
   const outer=forward<0&&c*lonSin[i]<-forward*bound;
   if(!outer&&!full)continue;
   const edge=Math.asin(clamp(s*cp-z*sp,-1,1))/D-pitch;
   const w=weight*easeArc((edge-6)/20)*easeArc((65-edge)/10)*easeArc((end-edge)/11);
   if(!w)continue;
   const t=Math.floor(2*edge),l=5*t,r=2*edge-t;
   const val=a=>data[l+a]+r*(data[l+a+5]-data[l+a]);
   const k=2*(181*j+i),p=(g[k]-val(0))/val(2);
   let y=outer&&p>0&&p<1?val(1)+p*(val(3)+(1-p)*val(4)):g[k+1];
   // As the arc flattens, match the horizontal tangent on its axis.
   const f=full*easeArc((edge-23)/15)*easeArc((103-edge-2*pitch)/12);
   const target=val(1)+((edge+pitch*2)*H/112.5-val(1))*(1-(g[k]/val(0))**2);
   g[k+1]+=w*(y+f*(target-y)-g[k+1]);
  }
 }
}

// Fit an entire family of parallels on the receding side. When the rim
// moves faster than the centre a nearly flat shoulder can develop between
// them. Hold both intercepts fixed. For q = (y - mid) / rise use
//   x² = width² q + bend q(1-q).
// This is a parabola at zero bend and tends to an ellipse at a closed cut.
// When rise changes sign, fit y(x) with an even polynomial instead. Both
// fits flatten continuously, without dividing by a vanishing rise.
const arcWeights=Float64Array.from({length:5},(_,i)=>Math.exp(-i*i/7));
const arcSpread=Float64Array.from({length:8},(_,i)=>Math.exp(-i*i/8));
const arcNorm=2*arcSpread.reduce((a,b)=>a+b)-1;
function recedingArcs(g,pitch){
 const rows=new Float64Array(181*4),bend=new Float64Array(181);
 for(let j=70;j<=174;j++){
  const lat=j*.5;
  const mid=H*(1-2*project(...tiltRay(0,lat,pitch),g)[1]);
  const [u,v]=project(...tiltRay(180,lat,pitch),g);
  const width2=(PI*(2*u-1))**2,rise=H*(1-2*v)-mid;
  rows[4*j]=mid;rows[4*j+1]=rise;rows[4*j+2]=width2;
  const inverted=rise<0;
  if(inverted?width2<=.06:rise<=.08||lat<=pitch+38)continue;
  let num=0,den=0;
  for(let i=5;i<180;i+=5){
   const [a,b]=project(...tiltRay(i,lat,pitch),g);
   const x2=(PI*(2*a-1))**2,y=H*(1-2*b)-mid;
   const q=inverted?x2/width2:y/rise;
   const basis=q*(1-q)*(inverted?1+.58*(1-q):1);
   num+=basis*(inverted?y-rise*q:x2-width2*q);
   den+=basis*basis;
  }
  // Negative coefficients encode the inverted family. Regularise the
  // least-squares estimate as a parallel approaches the horizontal.
  bend[j]=inverted?-clamp(num*rise/(den*(rise*rise+.04)+1e-8),0,.97):
   clamp(num/(den+1e-8),0,.64*width2+30*rise*rise)
   *easeArc((rise-.08)/.18)*easeArc((lat-pitch-38)/11);
 }
 for(let j=74;j<=170;j++){
  let sum=0,norm=0;
  for(let i=-4;i<=4;i++){
   const w=arcWeights[Math.abs(i)];
   sum+=w*bend[j+i];norm+=w;
  }
  rows[4*j+3]=sum/norm;
 }
 return rows;
}
function fairReceding(g,pitch,weight){
 if(!weight)return;
 const rows=recedingArcs(g,pitch),delta=new Float32Array(g.length);
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D);
 for(let j=1;j<180;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D);
  for(let i=1;i<180;i++){
   const lat=Math.asin(clamp(s*cp-c*lonCos[i]*sp,-1,1))/D;
   if(lat<=37||lat>=85)continue;
   const w=weight*easeArc((112-lat-pitch)/14)*easeArc((lat-37)/10)
    *easeArc((67.5+pitch-lat)/2.5)*easeArc((85-lat)/7);
   if(!w)continue;
   const base=Math.floor(2*lat),l=4*base,t=2*lat-base;
   const val=n=>rows[l+n]+t*(rows[l+n+4]-rows[l+n]);
   const k=2*(181*j+i),mid=val(0),rise=val(1),width2=val(2),bend=val(3);
   const a=Math.max(0,bend),h=a/Math.max(rise,.04);
   // Move along the crossing meridian. Dampen the tangential component
   // as the two curves approach parallel to avoid sideways stretching.
   const di=sp*lonSin[i]/c,dj=2*(cp*c+sp*s*lonCos[i]);
   const tx=di*(g[k+2]-g[k-2])+dj*(g[k+362]-g[k-362]);
   const ty=di*(g[k+3]-g[k-1])+dj*(g[k+363]-g[k-361]);
   let x=g[k],y=g[k+1]-mid;
   for(let n=0;n<3;n++){
    let fx=2*x*rise,fy=2*y*h-width2-a,v=x*x*rise+y*(h*y-width2-a);
    if(bend<0&&width2>.05){
     const q=x*x/width2,r=1-q;
     v-=rise*x*x*bend*r*(1+.58*r);
     fx*=1-bend*(r-q+.58*r*(r-2*q));
    }
    const step=v/(fx*fx+fy*fy+1e-18);
    const cross=tx*fy-ty*fx,dot=tx*fx+ty*fy;
    const shear=dot*cross/(dot*dot+.26*cross*cross+1e-18);
    x-=step*(fx+shear*fy);y-=step*(fy-shear*fx);
   }
   delta[k]=w*(x-g[k]);delta[k+1]=w*(y+mid-g[k+1]);
  }
 }
 // Spread displacement across adjacent photographic rays. Near the
 // tip keep the fit local, since the cut opens between adjacent rows.
 for(let j=1;j<180;j++){
  const local=easeArc((j-115)/17)*easeArc((pitch-6)/7.5),gain=easeArc(j/24)*(1-local)/arcNorm;
  for(let i=1;i<180;i++){
   const k=2*(181*j+i);
   let x=delta[k],y=delta[k+1];
   for(let n=1;gain&&n<arcSpread.length;n++){
    const w=arcSpread[n];
    const upper=j+2*n,sign=upper>180?-1:1;
    const p=2*(Math.abs(j-2*n)*181+i),q=2*((upper>180?360-upper:upper)*181+i);
    x+=w*(delta[p]+sign*delta[q]);y+=w*(delta[p+1]+sign*delta[q+1]);
   }
   g[k]+=gain*x+local*delta[k];g[k+1]+=gain*y+local*delta[k+1];
  }
 }
}
// Smooth across the join between cap and cut as the innermost circle
// opens. Shorten the stencil at the edge to keep the silhouette exact.
function softenTip(g,weight){
 if(!weight)return;
 const buf=g.slice();
 for(const [dx,dy] of [[10,6],[5,3],[3,2],[2,1]]){
  for(let pass=0;pass<2;pass++){
   const src=pass?buf:g,dst=pass?g:buf;
   for(let j=106;j<166;j++){
    const a=weight*.68*easeArc((j-106)/23)*easeArc((166-j)/21);
    for(let i=103;i<180;i++){
     const k=j*362+i*2,left=2*dx,right=2*Math.min(180-i,dx),t=right/left;
     const f=a*easeArc((i-103)/33)*easeArc((180-i)/39)/(1+t);
     for(let d=k;d<=k+1;d++){
      const u=src[d];
      const mx=(t*(src[d-left]-u)+src[d+right]-u)/(1+t);
      const my=(src[d-362*dy]+src[d+362*dy])*.5-u;
      dst[d]=u+f*(mx+t*my);
     }
    }
   }
  }
 }
}

// Smooth both coordinates along true meridians across the camera horizon.
// Reflect across each pole, reversing x. Restrict support to the front so
// a sample from the other lip of the cut cannot pull on the middle.
function smoothMeridians(mesh,far,pitch,gain){
 if(!gain)return;
 // Sample every 3° in longitude and 2° in latitude. Only the rows
 // touching the active band [-49°, 53°] need filtered displacements.
 const W=61,Ht=91,minDepth=Math.cos(81*D);
 const src=new Float64Array(W*Ht*2),dst=new Float64Array(W*Ht*2);
 const lonStep=3,latStep=2;
 for(let i=1;i<W;i++)for(let j=0;j<Ht;j++){
   const [a,b]=tiltRay(i*lonStep,latStep*j-90,-pitch);
   const [x,y]=project(a,Math.abs(b),b<0?far:mesh);
   const k=(j*W+i)*2;
   src[k]=PI*(2*x-1);
   src[k+1]=Math.sign(b)*H*(1-2*y);
 }
 for(let j=0;j<Ht;j++)src[2*j*W+1]=src[2*j*W+3];
 const sigma=16;
 const kernel=Float64Array.from({length:Math.ceil(sigma*1.8)},(_,i)=>{
    const u=i*latStep/sigma;return Math.exp(-.5*u*u)*(1+.38*(1-u*u));
 });
 const norm=kernel[0]+kernel.slice(1).reduce((a,b)=>a+2*b,0);
 for(let i=0;i<=47;i++)for(let j=20;j<=72;j++){
  const k=2*(j*W+i);
  let x=0,y=0;
  for(let n=1;n<kernel.length;n++){
    const r=j+n,h=j-n;
    const a=2*(Math.abs(h)*W+(h<0?60-i:i));
    const b=2*((r>90?180-r:r)*W+(r>90?60-i:i));
    x+=kernel[n]*((h<0?-1:1)*src[a]+(r>90?-1:1)*src[b]-2*src[k]);
    y+=kernel[n]*(src[a+1]+src[b+1]-2*src[k+1]);
  }
  dst[k]=x/norm;dst[k+1]=y/norm;
 }
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D);
 for(let j=0;j<180;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D);
  for(let side=1;side>=-1;side-=2){
   const g=side<0?far:mesh;
   for(let i=0;i<180;i++){
    const z=c*lonCos[i],up=side*s*cp+z*sp;
    if(up<-.76||z<minDepth)break;
    const right=c*lonSin[i],front=z*cp-side*s*sp,lon=Math.atan2(right,front)/D;
    if(lon>=140)continue;
    const lat=Math.asin(clamp(up,-1,1))/D;
    const w=gain*easeArc((140-lon)/56)*easeArc((lat+49)/36)
     *easeArc((53-lat)/20)*easeArc((81-Math.acos(z)/D)/26);
    if(!w)continue;
    const a=lon/lonStep,b=(90+lat)/latStep,u=a|0,v=b|0,r=a-u,t=b-v,k=2*(v*W+u);
    const lerp=l=>dst[l]+r*(dst[l+2]-dst[l]);
    const dx=lerp(k)*(1-t)+lerp(k+2*W)*t;
    const dy=lerp(k+1)*(1-t)+lerp(k+2*W+1)*t;
    const idx=2*(181*j+i);
    if(i)g[idx]+=w*dx;
    g[idx+1]+=w*side*dy*.5;
   }
  }
 }
}

// Follow a fixed geographic ray as the pole approaches the centre.
// Fitting each angle in isolation lets a landmark slide sideways and
// then slide back as it crosses a band. Instead interpolate its x from
// the level view to the pole view with a monotone function of sin(pitch).
// Both halves use the same geographic coordinates, including on row 0.
let poleView;
function azimuthScale(z){
 return z>.999999?.89:.89*Math.acos(z)/Math.sqrt(1-z*z);
}
function trackFront(mesh,far,level,pitch,strength){
 if(!strength)return;
 if(!poleView){
  poleView=levelRef.slice();
  centre(poleView,1);smoothFront(poleView,90,1);
 }
 const cp=Math.cos(pitch*D),sp=Math.sin(pitch*D),rise=.66*easeArc((60-pitch)/33);
 const decay=(1-sp)/(1+.56*sp);
 for(let j=0;j<180;j++){
  const c=Math.cos(j*.5*D),s=Math.sin(j*.5*D),vertical=rise*easeArc(j/35);
  for(let side=1;side>=-1;side-=2){
   const g=side<0?far:mesh;
   for(let i=0;i<180;i++){
    const z=c*lonCos[i],up=side*s*cp+z*sp;
    if(up<-.9)break;
    const q=Math.acos(clamp(up,-1,1)),lat=90-q/D;
    const right=c*lonSin[i],front=z*cp-side*s*sp,lon=Math.atan2(right,front)/D;
    // Carry the horizontal motion smoothly through the equator. Taper
    // before the pole-view cut, which starts 22.5° below it on axis.
    const reach=21+34*easeArc(lon/34);
    if(lat<=-reach||lon>=135)continue;
    const w=strength*easeArc((135-lon)/64)*easeArc((90-lat)/11);
    if(!w)continue;
    const k=2*(181*j+i),[u,v]=project(lon,lat,level);
    if(i){
     // In the pole view the forward axis is the geographic up axis.
     const [a]=project(Math.atan2(right,up)/D,Math.asin(clamp(-front,-1,1))/D,poleView);
     // Bound the rate south of the equator to keep the fraction
     // between 0 and 1, even as the far hemisphere comes into view.
     const extra=Math.max(0,q-1.45);
     const qx=q-extra+extra/Math.sqrt(1+6*extra*extra);
     const rate=(1-.4*easeArc((45-lat)/65))*(2.45-qx+.45*Math.cos(lon*D));
     const fraction=(1-sp)/(1-sp+sp*rate);
     const target=PI*(2*(a+fraction*(u-a))-1);
     g[k]+=w*easeArc((lat+reach)/(45+reach))**2*(target-g[k]);
    }
    if(vertical&&lat>6){
     // Rotate on an equidistant disk. The residual from the level
     // chart fades continuously as the view approaches the pole.
     const residual=H*(1-2*v)-up*azimuthScale(front);
     const target=s*azimuthScale(z)+side*residual*decay;
     g[k+1]+=w*vertical*easeArc((lat-6)/39)**2*(target-g[k+1]);
    }
   }
  }
 }
}
// Redistribute samples along the receding rim. A reflected continuation
// of the diagonal y-x keeps the top of the cut fixed. Carry the boundary
// correction into the photograph radially around that tip, so a moving
// meridian does not inherit a crease at the latitude where the cut opens.
const cutWeights=Float64Array.from({length:40},(_,n)=>Math.exp(-n*n/338));
const cutNorm=2*cutWeights.reduce((a,b)=>a+b)-1;
function roundBack(g,strength,angle){
 if(!strength)return;
 const src=g.slice(),edge=new Float64Array(362);
 const read=n=>src[n*362+361]-src[n*362+360];
 for(let i=180;i>98;i--){
  const r=180-i,w=strength*easeArc((i-98)/44)/cutNorm,spread=Math.exp(-r/30);
  for(let j=1;j<167;j++){
   const k=362*j+2*i;
   let x=0,y=0,along=0;
   for(let n=1;n<cutWeights.length;n++){
    const l=j-n,h=j+n,a=362*Math.abs(l)+2*i,b=h>180?362*(360-h)+2*r:k+362*n;
    const q=cutWeights[n],u=l<0?2*src[2*i+1]-src[a+1]:src[a+1];
    x+=q*(src[a]+(h>180?-src[b]:src[b])-2*src[k]);
    y+=q*(u+src[b+1]-2*src[k+1]);
    if(!r&&j<135)along+=q*(u-src[a]+(h>135?2*H-read(270-h):read(h))-2*read(j));
   }
   if(!r){
    let a=0,b=135;
    if(j<135){
     const d=read(j)+along/cutNorm;
     while(b-a>1){
      const m=(a+b)>>1;
      if(read(m)<d)a=m;else b=m;
     }
     const h=362*a+360,p=(d-read(a))/(read(b)-read(a));
     edge[2*j]=cutNorm*(src[h]+p*(src[h+362]-src[h])-src[k]);
     edge[2*j+1]=cutNorm*(src[h+1]+p*(src[h+363]-src[h+1])-src[k+1]);
    }
    edge[2*j]-=x;edge[2*j+1]-=y;
   }
   const h=j-135,d=Math.min(134.99,Math.hypot(h,1.1*r)),n=Math.floor(d),t=d-n;
   const a=270-2*n,b=270+2*n;
   const v=d?clamp(.5-.5*h/d,0,1):.5;
   const mix=easeArc((j-74)/24);
   const offset=u=>v*(edge[a+u]+t*(edge[a+u-2]-edge[a+u]))+
     (1-v)*((edge[b+u]||0)+t*((edge[b+2+u]||0)-(edge[b+u]||0)));
   // At high pitch leave the inner fan to the axisymmetric cap.
   const cap=1-easeArc((j-134)/27)*easeArc((angle-43)/28);
   const f=w*easeArc(j/16)*easeArc((167-j)/27)*cap;
   g[k]+=f*(x+spread*((1-mix)*edge[2*j]+mix*offset(0)));
   g[k+1]+=f*(y+spread*((1-mix)*edge[2*j+1]+mix*offset(1)));
  }
 }
}

// Every control mesh is a function of the viewing angle alone. The
// two halves are sampled in positive coordinates and mirrored on display.
function rawMesh(g,shape,angle){
 const pitch=Math.min(88,angle),mesh=g.slice(),farWeight=1-shape/100;
 const roundness=easeArc((70-shape)/55);
 const t=easeArc(pitch/88);
 centre(mesh,t);
 smoothFront(mesh,angle,t,shape);
 let far;
 if(pitch<55){
  const f=easeArc(pitch/17)*easeArc((46-pitch)/25)*farWeight;
  fairMeridians(mesh,easeArc(pitch/14)*easeArc((45-pitch)/20));
  far=mesh.slice();
  easeSeam(mesh,-.55*easeArc(pitch/14)*easeArc((32-pitch)/18)*farWeight);
  const outer=easeRing(mesh,pitch,45,.53,easeArc((pitch-4)/12)*easeArc((45-pitch)/8));
  const inner=easeRing(mesh,pitch,67.5,.6,easeArc(pitch/6)*easeArc((55-pitch)/12));
  fairCap(mesh,pitch,inner,outer,roundness);
  fairSpan(mesh,easeArc(pitch/13)*easeArc((55-pitch)/18));
  easeSeam(far,f*.76);
  fairBelt(mesh,far,pitch,easeArc(pitch/13)*easeArc((48-pitch)/17)*farWeight);
  softenFan(far,pitch,easeArc((pitch-7)/12)*easeArc((32-pitch)/14)*farWeight);
  liftRim(mesh,far,(1-.12*roundness)*easeArc(pitch/19)*easeArc((40-pitch)/15)*farWeight);
 }else far=mesh.slice();
 fairOpening(mesh,angle,easeArc((angle-16)/12));
 fairOpening(far,angle,easeArc((angle-58)/32));
 roundBack(far,roundness*easeArc(angle/24),angle);
 roundBack(mesh,roundness*easeArc((angle-62)/28),angle);
 fairLower(far,angle,easeArc((pitch-6)/11)*easeArc((62-pitch)/15)*easeArc((100-shape)/55));
 fairReceding(far,pitch,easeArc(pitch/7.5)*easeArc((36-pitch)/12)*easeArc((90-shape)/65));
 softenTip(far,easeArc((pitch-8)/5)*easeArc((27-pitch)/9)*easeArc((50-shape)/50));
 // The two halves trade places at a pole. Carry part of each
 // correction across it so the tracked motion keeps its velocity.
 const across=.5*roundness*easeArc((angle-72)/18);
 const nearStart=across?mesh.slice():null,farStart=across?far.slice():null;
 trackFront(mesh,far,g,angle,(1-Math.exp(-angle/4))*roundness);
 if(across)for(let k=0;k<mesh.length;k+=2){
  const dx=mesh[k]-nearStart[k];
  mesh[k]-=across*(far[k]-farStart[k]);
  far[k]-=across*dx;
 }
 smoothMeridians(mesh,far,angle,.85*roundness*easeArc(angle/12)*easeArc((90-angle)/8));
 mesh.far=far;
 return mesh;
}
// A convex combination of points on an oval lands just inside it. Move
// the blended cut back onto the selected outline, spreading the subpixel
// displacement inwards along the same diagonals as the shape slider.
function matchOutline(g,out){
 for(let j=0;j<135;j++){
  const a=362*j+360,x=out[a],y=Math.abs(out[a+1]),d=y-x;
  let l=0,r=135;
  while(r-l>1){
   const m=(l+r)>>1,k=362*m+360;
   if(g[k+1]-g[k]<d)l=m;else r=m;
  }
  const h=362*l+360,dx=g[h+362]-g[h],dy=g[h+363]-g[h+1];
  const shift=(dx*(y-g[h+1])-dy*(x-g[h]))/(dy-dx);
  if(Math.abs(shift)<1e-8)continue;
  const sign=Math.sign(out[a+1]);
  for(let i=91;i<=180;i++){
   const v=(i-90)/90,k=362*j+i*2,f=shift*v*v*v*v;
   out[k]+=f;out[k+1]+=sign*f;
  }
 }
}
// Cubic B-spline in pitch. Adjacent intervals share position, velocity
// and acceleration. There is no time delay: reversing a drag or exporting
// at the same angle evaluates exactly the same surface.
const families=new WeakMap(),pitchSteps=20;
let corrected=null;
function projection(o){
 // During the roll the four corners recede before the second notch.
 // Reverse the wheel and the user's selected outline returns exactly.
 let shape=o.rect?100:o.shape??0;
 if(o.travel?.t>0)shape*=easeArc(1-o.travel.t/.34);
 const g=baseProjection({shape}),tilt=o.travel?.pitch??o.tilt??0;
 if(!tilt)return g;
 if(corrected?.source===g&&corrected.tilt===tilt)return corrected.g;
 const x=Math.min(1,Math.abs(tilt)/90)*pitchSteps;
 const j=Math.floor(x),t=x-j,u=1-t;
 const w0=u*u*u/6,w1=(4-6*t*t+3*t*t*t)/6,w2=(4-6*u*u+3*u*u*u)/6,w3=t*t*t/6;
 // Crossing zero swaps hemispheres. Keep the exact level geometry
 // while matching the velocity and acceleration of the two halves.
 const first=j===0?w0-.5*w1:j===1?1.5*w0:w0;
 const second=j===0?1.5*w1:j===1?w1-.5*w0:w1;
 function half(index,far){
  if(index>pitchSteps){index=2*pitchSteps-index;far=!far}
  const n=Math.abs(index);
  const f=control(g,shape,n);
  return far&&f.far?f.far:f;
 }
 function blend(far){
  const a=half(j-1,far),b=half(j,far),c=half(j+1,far),d=half(j+2,far);
  const out=new Float32Array(g.length);
  for(let k=0;k<out.length;k++)out[k]=first*a[k]+second*b[k]+w2*c[k]+w3*d[k];
  if(j<2&&shape<70){
   // With P[-1] from the opposite half the interpolating control
   // at zero is 1.5 * level - .25 * (P[-1] + P[1]).
   const left=half(1,!far),right=half(1,far);
   const delta=(j===0?w0-.25*w1:-.25*w0)*easeArc((70-shape)/45);
   for(let k=0;k<out.length;k++)out[k]+=delta*(left[k]-right[k]);
  }
  matchOutline(g,out);
  return out;
 }
 const mesh=blend(false);
 mesh.far=blend(true);mesh.nearSign=Math.sign(tilt);
 corrected={source:g,tilt,g:mesh};
 return mesh;
}
// A derivative in chart space follows different landmarks as the camera tilts.
// Transport each ray by one control interval first, then take differences.
// Use the same triangle weights for both halves and all viewing angles.
const arcTracks=new Map();
function projectionSamples(direction){
 if(arcTracks.has(direction))return arcTracks.get(direction);
 const count=181*181;
 const weight=new Float32Array(count*2),id=new Int32Array(count),offset=new Int16Array(count);
 for(let j=0,l=0;j<=180;j++)for(let i=0;i<=180;i++,l++){
  const [lon,lat]=tiltRay(i,j/2,-direction*90/pitchSteps);
  const x=Math.min(180,Math.abs(lon)),y=Math.min(180,Math.abs(lat)*2);
  const a=Math.min(179,x|0),b=Math.min(179,y|0);
  const u=x-a,v=y-b;
  // Signed one-based index. Use the renderer's diagonal in the cell.
  id[l]=(2*(181*b+a)+1)*(lat<0?-1:1);
  if(b===179){
   // The top of this cell is one vertex shared by the whole fan.
   offset[l]=2;weight[2*l]=u*(1-v);weight[2*l+1]=v;
  }else{
   offset[l]=u>v?2:362;
   weight[2*l]=Math.abs(u-v);weight[2*l+1]=Math.min(u,v);
  }
 }
 const table={weight,id,offset};arcTracks.set(direction,table);
 return table;
}
function addRays(out,near,far,direction){
 const {weight,id,offset}=projectionSamples(direction);
 for(let i=0,k=0;i<id.length;i++,k+=2){
  const a=id[i],u=weight[k],v=weight[k+1];
  const g=a<0?far:near,b=Math.abs(a)-1,c=b+offset[i],d=b+364;
  out[k]+=(1-u-v)*g[b]+u*g[c]+v*g[d];
  out[k+1]+=(a<0?-1:1)*((1-u-v)*g[b+1]+u*g[c+1]+v*g[d+1]);
 }
}
const rawFrames=[levelRef];
// The zero-pitch view is a design constraint. Treat it as its own chart,
// not an average of views that have already opened the back of the sphere.
function levelChart(src){
 // Smooth the change in tangent at the 45° shoulder along the existing
 // meridians, then return the edge samples to the original silhouette.
 const g=src.slice();
 const kernel=Array.from({length:17},(_,i)=>Math.exp(-.5*((i-8)/2.5)**2));
 const sum=kernel.reduce((a,b)=>a+b);
 for(let y=78;y<=100;y++){
  const weight=easeArc(1-Math.abs(y-89)/12)/sum;
  for(let x=106;x<=180;x++){
   const k=362*y+2*x,f=weight*easeArc((x-105)/45);
   for(let i=k;i<=k+1;i++){
    let delta=0;
    for(let n=-8;n<=8;n++)delta+=kernel[n+8]*(src[i+n*362]-src[i]);
    g[i]+=f*delta;
   }
  }
 }
 matchOutline(src,g);
 // Draw the first white parallel inwards along the rim. Redistribute the
 // surrounding belt, not just the line. The offset and its first two
 // derivatives vanish at both limits and at the side meridian (90°).
 // Rows are half degrees. Cubic interpolation preserves the meridian tangent.
 const out=g.slice();
 for(let y=77;y<124;y++){
  const rise=2.44*Math.cos(PI*(y-100)/48)**4;
  for(let x=91;x<=180;x++){
   const d=rise*((x-90)/90)**2.5,step=Math.floor(d),t=d-step;
   const k=362*y+2*x;
   for(let i=k;i<=k+1;i++){
    const j=i+362*step,a=g[j-362],b=g[j],c=g[j+362],e=g[j+724];
    out[i]=b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*(b-c)+e-a)));
   }
  }
 }
 return out;
}

// Extend the constraint along the same physical rays in nearby control
// frames. Fading the correction at a fixed screen position makes texture
// features stretch and rebound as they cross the stationary patch.
function carryLevel(g,j,sign){
 const angle=j*90/pitchSteps;
 if(angle>=22)return;
 const delta=new Float64Array(g.length);
 addRays(delta,levelDelta,levelDelta,-j*sign);
 const cp=Math.cos(angle*D),sp=Math.sin(angle*D);
 const low=Math.sin((sign>0?35:55)*D),high=Math.sin((sign>0?62:67)*D);
 const fade=easeArc(1-angle/22);
 for(let y=0;y<=180;y++){
  const c=Math.cos(y*.5*D),s=Math.sin(y*.5*D);
  const cap=(sign>0 ? .3 : 1)*easeArc((y-8)/48);
  for(let x=1;x<180;x++){
   const across=c*lonSin[x];
   if(across<=D)continue;
   const height=s*cp+sign*c*lonCos[x]*sp;
   const f=fade*easeArc((across-D)/(21*D))*(1-cap*easeArc((height-low)/(high-low)));
   const k=362*y+2*x;
   g[k]+=f*delta[k];g[k+1]+=f*delta[k+1];
  }
 }
}
// At 22.5° the far pole meets the end of the cut. Slow the separation
// of its two images along the rim, without dragging the rest of a
// meridian back into the centre. Work in (x, depth below the rim).
function openTip(g,angle){
 const gain=.96*easeArc((angle-13)/8)*easeArc((39-angle)/14);
 if(!gain)return;
 const span=.68+.92*easeArc((angle-18)/9);
 const release=easeArc((angle-23)/4)*easeArc((36-angle)/4.5);
 // Freeze the profile before redistributing its vertices.
 const edge=new Float64Array(272);
 for(let j=0;j<=135;j++){
  const k=362*j+360;
  edge[2*j]=g[k];edge[2*j+1]=g[k+1];
 }
 function rim(x){
  let l=0,r=135;
  while(r-l>1){
   const m=(l+r)>>1;
   if(edge[2*m]<x)r=m;else l=m;
  }
  const k=2*l;
  return edge[k+1]+(edge[k+3]-edge[k+1])*((x-edge[k])/(edge[k+2]-edge[k]));
 }
 for(let j=73;j<177;j++){
  const w=gain*easeArc((j-72)/30)*easeArc((177-j)/17);
  for(let i=1;i<=180;i++){
   const k=362*j+2*i,x=g[k],depth=rim(x)-g[k+1];
   if(depth>.7)continue;
   const width=.035*(.02+.98*x/Math.hypot(.56,x));
   const shift=w*Math.exp(-depth/width)*Math.exp(-((x/span)**4));
   const dist=depth*(1+.15*shift),x0=x*(1-shift);
   // Preserve spacing inside the opening as it widens. The second
   // displacement vanishes at the cut and on the symmetry axis.
   const q=x0/.43,d=dist/.07;
   const h=release*Math.exp(-q*q-d*d)*(dist/(dist+.005));
   g[k]=x0*(1+.55*h);
   g[k+1]=rim(g[k])-dist;
  }
 }
}
// Behind the pole the two halves meet on the vertical axis. A height
// difference linear in |x| makes a V when mirrored. Multiply the drop
// by x / hypot(x, radius) to make it quadratic at the join and recover
// the original slope farther out. Keep the centre and the rim pinned.
function roundJoin(g,angle,near){
 const late=easeArc((angle-23)/9);
 // Give the opening pole room to separate before blending this join.
 const early=.8*easeArc(angle/13.5)*easeArc((21.5-angle)/6.5);
 const gain=near?easeArc((angle-63)/21):late+early;
 if(!gain)return;
 const span=.6-.25*easeArc((angle-44)/19);
 for(let j=121;j<166;j++){
  const weight=gain*easeArc((j-120)/15)*easeArc((166-j)/20);
  const k=362*j+360,y=g[k+1];
  const radius=.265+late*(.09+.105*easeArc((j-135)/5));
  // Only the last 33° of the chart approach this seam. A small screen
  // x alone also selects unrelated terrain near the top of the fan.
  for(let i=179;i>147;i--){
   const l=k-2*(180-i),x=g[l];
   const u=x/span;
   const blend=(1-x/Math.hypot(x,radius))*Math.exp(-u*u);
   g[l+1]+=weight*blend*(y-g[l+1])*easeArc((i-147)/22);
  }
 }
}
function roundFrame(j){
 function frame(index){
  const n=index>pitchSteps?2*pitchSteps-index:Math.abs(index);
  return rawFrames[n]??=rawMesh(levelRef,0,n*90/pitchSteps);
 }
 const angle=j*90/pitchSteps,cp=Math.cos(angle*D),sp=Math.sin(angle*D);
 const frontGain=.73*easeArc((60-angle)/30),outerGain=.15*easeArc(1-angle/40);
 function neighbours(sign,step){
  const buf=new Float64Array(levelRef.length);
  for(const n of [-step,step]){
   const a=frame(j+n),b=a.far||a;
   const swap=(j+n<0||j+n>pitchSteps)!==(sign<0);
   addRays(buf,swap?b:a,swap?a:b,sign*n);
  }
  return buf;
 }
 function half(sign){
  const ref=frame(j),out=(sign===1?ref:ref.far||ref).slice();
  // Compare opposite 4.5° steps. On the receding side of a shallow
  // tilt, the cap can sweep past a landmark over many more degrees.
  // Include a 13.5° pair there. Distance from the cut plane is invariant
  // under pitch and makes the longer stencil vanish smoothly at the cut.
  const buf=neighbours(sign,1),wide=outerGain?neighbours(sign,3):buf;
  for(let y=0;y<=180;y++){
   const c=Math.cos(y*.5*D),s=sign*Math.sin(y*.5*D);
   const polar=easeArc((y-130)/50),outer=outerGain*easeArc((y-14)/55);
   const local=.3*(1-.75*easeArc((angle-45)/35)*easeArc((y-116)/64));
   for(let x=0;x<=180;x++){
    const k=2*(181*y+x),z=c*lonCos[x],right=c*lonSin[x];
    const r=Math.hypot((180-x)*Math.max(.28,c),y*.5-67.5);
    const f=local*easeArc(r/14)*(1-frontGain*easeArc((120-x+(x-90)*polar)/75));
    const long=outer*easeArc(right/(16*D))*easeArc((.32-z)/.52);
    if(x&&(x!==180||y<135)&&y<180){
     // Keep the part of the motion already constrained by trackFront.
     const lat=Math.asin(clamp(z*sp+s*cp,-1,1))/D;
     const lon=Math.atan2(right,z*cp-s*sp)/D;
     const keep=1-.98*easeArc((140-lon)/62)*easeArc((lat-10)/37);
     out[k]+=keep*((f-.55*long)*(buf[k]-2*out[k])+long*(wide[k]-2*out[k]));
    }
    const v=.6*long;
    out[k+1]+=(f-.55*v)*(buf[k+1]-2*out[k+1])+v*(wide[k+1]-2*out[k+1]);
   }
  }
  // Leave the centre exactly on the optical axis.
  const offset=out[1];
  for(let k=1;k<out.length;k+=2)out[k]-=offset*easeArc(1-Math.hypot(out[k],out[k-1])/1.1);
  out[1]=0;
  for(let k=362*180;k<out.length;k+=2){out[k]=0;out[k+1]=out[362*180+1]}
  matchOutline(levelRef,out);
  return out;
 }
 const out=half(1);
 if(!j)return out;
 const far=half(-1);
 carryLevel(out,j,1);carryLevel(far,j,-1);
 fairReceding(far,angle,.9*easeArc(angle/6)*easeArc((32-angle)/15));
 openTip(far,angle);
 roundJoin(far,angle,false);
 roundJoin(out,angle,true);
 if(j===pitchSteps){
  for(let k=0;k<out.length;k++)out[k]=(out[k]+far[k])*.5;
 }else out.far=far;
 return out;
}

// In the first slider interval interpolate the *finished* control meshes.
// This also shares the caches while continuously changing the shape.
function control(g,shape,n){
 let frames=families.get(g);
 if(!frames){frames=[g];families.set(g,frames)}
 if(frames[n])return frames[n];
 if(!shape){
  frames[n]=roundFrame(n);
  // After the last control surface is available, all remaining draws
  // interpolate it directly. Release the temporary stencils and inputs.
  if(frames.length===pitchSteps+1&&frames.filter(Boolean).length===pitchSteps+1){
   rawFrames.length=1;
   arcTracks.clear();
  }
  return frames[n];
 }
 if(shape>=25)return frames[n]=rawMesh(g,shape,n*90/pitchSteps);
 const a=control(rounded,0,n),b=control(original,25,n),t=shape/25;
 function mix(u,v){
  const out=new Float32Array(g.length);
  for(let k=0;k<out.length;k++)out[k]=u[k]+t*(v[k]-u[k]);
  matchOutline(g,out);
  return out;
 }
 const out=mix(a,b);out.far=mix(a.far||a,b.far||b);
 return frames[n]=out;
}

const halfMesh=(g,sign)=>g.far&&sign*g.nearSign<0?g.far:g;
const rounded=levelChart(levelRef);
const levelDelta=roundFrame(0).map((v,k)=>rounded[k]-v);
let geometry=rounded;
// Prepare one pitch interval per idle slice. A drag can fill any missing
// slot synchronously and gives the same surface as the warmed cache.
if(typeof requestIdleCallback==='function'){
 let n=1;
 function warm(deadline){
  if(deadline.timeRemaining()>12||deadline.didTimeout){
   control(rounded,0,n);
   n++;
  }
  if(n<=pitchSteps)requestIdleCallback(warm,{timeout:1500});
 }
 requestIdleCallback(warm,{timeout:1500});
}
// One equator-to-pole arc is 1/4 turn; the boundaries divide it into
// 1/8 + 1/16 + 1/32 + 1/32 turns. Subdivide the open bands for reference.
const rows=[0,11.25,22.5,33.75,50.625,56.25,61.875,78.75];
const sides=[45,67.5];
for(let j=0;j<=180;j++){
 const i=(181*j+180)*2;
 if(j<=90)legacy[i]=PI;
 if(j>=90&&j<=135)legacy[i+1]=H;
 if(j>=135)legacy[i]=0;
}
// The arc is the actual +/-180° edge of the triangle mesh. A path of the
// same vertices supplies a smooth alpha edge for PNG and the wireframe.
const outlines=new WeakMap();
function outline(g){
 if(outlines.has(g))return outlines.get(g);
 const path=new Path2D();
 for(const [sx,sy] of [[1,-1],[-1,-1],[-1,1],[1,1]]){
  const side=halfMesh(g,-sy);
  for(let t=0;t<=135;t++){
    const j=sx*sy<0?t:135-t,k=2*(181*j+180);
    const x=.5+sx*side[k]/(2*PI),y=.5+sy*side[k+1]/(2*H);
    if(sx===1&&sy===-1&&!t)path.moveTo(x,y);else path.lineTo(x,y);
  }
 }
 path.closePath();outlines.set(g,path);return path;
}
// Horizontal bounds of a scanline. Used for pointer capture across a cut
// and to prevent labels from straddling opposite images of the same point.
function chord(g,v){
 if(g===legacy)return 1;
 const sy=g.far?g.nearSign:1,h=(1-2*v)*H*sy;
 const y=g.far?(h<g[361]?-h:h):Math.abs(h);
 if(g.far&&h<g[361])g=g.far;
 for(let j=0;j<135;j++){
   const i=2*(j*181+180),a=g[i+1],b=g[i+363];
   if(y<=b&&b>a)return (g[i]+(g[i+362]-g[i])*clamp((y-a)/(b-a),0,1))/PI;
 }
 return 0;
}
// Forward and inverse use the same two triangles in each cell as the renderer.
function project(yaw,pitch,mesh=geometry){
 const sy=Math.sign(pitch)||mesh.nearSign||1;
 mesh=halfMesh(mesh,pitch);
 const x=Math.abs(yaw),y=2*Math.abs(pitch);
 const i=Math.min(179,x|0),j=Math.min(179,y|0),u=x-i,v=y-j;
 function val(n){
  const k=(j*181+i)*2+n,a=mesh[k],b=mesh[k+2],c=mesh[k+362],d=mesh[k+364];
  if(j===179)return a+(b-a)*u*(1-v)+(d-a)*v;
  return u>=v?a+(b-a)*u+(d-b)*v:a+(d-c)*u+(c-a)*v;
 }
 return [.5+Math.sign(yaw)*val(0)/(2*PI),.5-sy*val(1)/(2*H)];
}
function unproject(u,v,g=geometry){
 const sy=v>.5?-1:1;
 const point=pickHalf(u,v,halfMesh(g,sy),sy);
 if(point||!g.far)return point;
 return pickHalf(u,v,halfMesh(g,-sy),-sy);
}
function pickHalf(u,v,g,signY){
 const x=Math.abs(2*u-1)*PI,y=(1-2*v)*H*signY;
 const signX=u<.5?-1:1;
 for(let j=0;j<180;j++)for(let i=0;i<180;i++){
   const a=(j*181+i)*2,b=a+2,c=a+362,d=a+364,ax=g[a],ay=g[a+1];
   if(x+1e-6<Math.min(ax,g[b],g[c],g[d])||x-1e-6>Math.max(ax,g[b],g[c],g[d])||
      y+1e-6<Math.min(ay,g[b+1],g[c+1],g[d+1])||y-1e-6>Math.max(ay,g[b+1],g[c+1],g[d+1]))continue;
   for(let s=0;s<2;s++){
     const p=s?d:b,q=s?c:d,px=g[p]-ax,py=g[p+1]-ay,qx=g[q]-ax,qy=g[q+1]-ay;
     const det=px*qy-py*qx;if(det<=0)continue;
     const m=((x-ax)*qy-(y-ay)*qx)/det,n=(px*(y-ay)-py*(x-ax))/det;
     if(m<-.00006||n<-.00006||m+n>1.00006)continue;
     const dx=j===179?m/Math.max(1e-8,1-n):s?m:m+n;
     return [signX*(i+clamp(dx,0,1)),signY*(j+clamp(s?m+n:n,0,1))*.5];
   }
 }
 return null;
}
// Direction of a five-zone ray after rotating around local
// right. Applying the inverse angle brings geographic points back to the chart.
function tiltRay(longitude,latitude,inclination){
 if(!inclination)return [longitude,latitude];
 const a=longitude*D,b=latitude*D,p=inclination*D;
 const x=Math.sin(a)*Math.cos(b),y=Math.sin(b),z=Math.cos(a)*Math.cos(b);
 const up=y*Math.cos(p)+z*Math.sin(p),forward=z*Math.cos(p)-y*Math.sin(p);
 return [Math.atan2(x,forward)/D,Math.atan2(up,Math.hypot(x,forward))/D];
}
function chartToWorld(lon,lat,o){
 const [x,y]=tiltRay(lon,lat,o.tilt);
 return [turn(o.front+x),y];
}
function worldToChart(lon,lat,o){
 return project(...tiltRay(turn(lon-o.front),lat,-o.tilt));
}
// CPU equivalent of the rolling surface in the vertex shader. Sheet
// coordinates are in half-heights, with positive y towards the top.
function foldRay(path,aspect,x,y,dx,dy,dz){
 const {wrap,eye,radius,fit,lead=0}=path;
 const roll=lead*Math.min(0,dz)**2;
 const sheet=(1-wrap)*(1-roll),sphere=wrap*radius+(1-wrap)*roll;
 const k=fit/Math.max(.0001,1-eye+eye*dz);
 return [k*(sheet*x+sphere*dx)/aspect,k*(sheet*y+sphere*dy)];
}
// Hit testing follows the visible face of the same folded mesh. Only build
// this temporary quadrant when a point is selected partway through a roll.
function foldedPoint(u,v,path,aspect){
 const sy=v>.5?-1:1;
 const point=pickFold(u,v,path,aspect,sy);
 // A tilted horizon can pass to either side of the display centre.
 if(point||!geometry.far)return point;
 return pickFold(u,v,path,aspect,-sy);
}
function pickFold(u,v,path,aspect,sy){
 const g=halfMesh(geometry,sy).slice();
 for(let j=0;j<=180;j++){
  const y=Math.sin(j*.5*D),c=Math.cos(j*.5*D);
  for(let i=0;i<=180;i++){
   const k=(j*181+i)*2;
   const [px,py]=foldRay(path,aspect,g[k]/H,g[k+1]/H,c*lonSin[i],y,c*lonCos[i]);
   g[k]=px*PI;g[k+1]=py*H;
  }
 }
 return pickHalf(u,v,g,sy);
}
function graphics(){
 const surface=document.createElement('canvas');
 const gl=surface.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true,depth:false});
 if(!gl)throw Error(msg('webgl'));
 const pr=gl.createProgram();
 function compile(kind,source){
  const sh=gl.createShader(kind);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+source);
  gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(pr,sh);
 }
 compile(gl.VERTEX_SHADER,`
 layout(location=0)in vec2 pos;
 layout(location=1)in vec3 tex;
 uniform vec4 bend;
 uniform vec3 framing;
 uniform vec4 cam;
 uniform int mode;
 out vec2 xy;out vec3 uvw;
 void main(){
   xy=pos;uvw=tex;gl_Position=vec4(pos,0.,1.);
   if(mode==5){
     // Roll each vertex onto the sphere. Opposite cut edges meet at the
     // same point behind the viewer. Then move the eye to the sphere centre.
     float lon=tex.x*6.28318530718,lat=(.5-tex.y)*3.14159265359;
     vec3 d=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
     vec2 curved=d.xy*bend.z/vec2(cam.w,1.);
     vec2 sheet=pos*vec2((16./9.)/cam.w,1.);
     // Only the rear hemisphere curls ahead. The squared depth brings
     // this correction and its slope to zero at the front hemisphere.
     float back=max(0.,-d.z);
     sheet=mix(sheet,d.xy/vec2(cam.w,1.),framing.z*back*back);
     gl_Position=vec4(framing.x*mix(sheet,curved,bend.x),0.,mix(1.,d.z,bend.y));
   }
 }`);
 compile(gl.FRAGMENT_SHADER,`
 precision highp int;
 uniform sampler2D photo;
 uniform int mode;
 uniform vec4 cam;
 uniform float turnX;
 uniform vec4 bend;
 uniform vec3 framing;
 uniform vec4 lines;
 uniform vec2 guideAlpha;
 uniform float wireMix;
 in vec2 xy;in vec3 uvw;out vec4 pixel;
 const float pi=3.141592653589793;
 // Distances to the original sphere's parallels and meridians in screen
 // pixels. Derivatives keep line thickness steady on the folding surface.
 float stroke(float d,float width){
   return clamp(.5+.5*width-d,0.,1.)*min(1.,width);
 }
 vec3 guides(vec3 rgb,vec2 uv,vec2 dx,vec2 dy){
   vec2 px=max(sqrt(dx*dx+dy*dy),vec2(1e-8));
   float lat=abs(uv.y-.5)*180.;
   float zone=min(abs(lat-45.),abs(lat-67.5));
   float row=abs(lat-11.25*clamp(floor(lat/11.25+.5),0.,3.));
   float band=clamp(floor((lat-45.)/5.625+.5),1.,3.);
   row=min(row,min(abs(lat-(45.+5.625*band)),abs(lat-78.75)));
   if(lines.z<.5)row=min(row,zone);
   float col=abs(fract((uv.x-.5-lines.x)*16.+.5)-.5)/16.;
   float white=min(col/px.x,row/(180.*px.y)),gold=zone/(180.*px.y);
   float unit=lines.w;
   float density=1.-smoothstep(.006,.025,px.y);
   // The middle of the open chart reads as farther away. Use the
   // unfolded coordinate so a grid line takes its contrast with it
   // as the two sides curl back, even when they cross the centre.
   float t=framing.y;
   float side=mode==5?smoothstep(.12,.94,abs(xy.x)):0.;
   float approach=mix(.86,1.055,smoothstep(0.,.93,t));
   float nearEdge=1.065+.105*smoothstep(0.,.4,t);
   float fade=smoothstep(.48,.615,t);
   float behind=mode==5&&!gl_FrontFacing?1.:smoothstep(.34,.595,abs(xy.x));
   float gain=mix(approach,nearEdge,side)*(1.-fade*behind);
   if(mode==1)gain=1.055;
   float light=min(1.,lines.y*gain)*density;
   vec3 base=rgb;
   rgb=mix(rgb,vec3(.02,.08,.13),.29*light*stroke(white,2.1*unit));
   rgb=mix(rgb,vec3(1.),light*stroke(white,1.55*unit));
   rgb=mix(base,rgb,guideAlpha.y);
   vec3 gridLayer=rgb;
   rgb=mix(rgb,vec3(.14,.08,0.),.62*lines.z*stroke(gold,4.6*unit));
   rgb=mix(rgb,vec3(1.,.816,.427),lines.z*stroke(gold,2.85*unit));
   return mix(gridLayer,rgb,guideAlpha.x);
 }
 void main(){
   vec2 uv;
   vec2 screen=xy*vec2(cam.w,1.)/.915;
   float rho=length(screen);
   float depth=sqrt(max(0.,1.-dot(screen,screen)));
   if(mode==0){
     uv=vec2(.5+turnX+uvw.x/max(uvw.z,1e-8),uvw.y);
   }else if(mode==1||mode==3||mode==4||mode==5){
     float a=cam.x,b=cam.y;
     vec3 F=vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));
     vec3 R=vec3(cos(a),0.,-sin(a));
     vec3 U=vec3(-sin(a)*sin(b),cos(b),-cos(a)*sin(b));
     vec3 local=normalize(vec3(xy*vec2(cam.w,1.)*cam.z,1.));
     if(mode==4||mode==5){
       float lon=uvw.x/max(uvw.z,1e-8)*2.*pi,lat=(.5-uvw.y)*pi;
       local=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
     }
     if(mode==3)local=vec3(screen,depth);
     vec3 ray=F*local.z+R*local.x+U*local.y;
     uv=vec2(.5+atan(ray.x,ray.z)/(2.*pi),.5-atan(ray.y,length(ray.xz))/pi);
   }else uv=vec2(.5+.5*xy.x,.5-.5*xy.y);
   vec2 dx=dFdx(uv),dy=dFdy(uv);
   dx.x-=round(dx.x);dy.x-=round(dy.x);
   vec2 lineDx=dx,lineDy=dy;
   // At zenith/nadir a single pixel may span half the azimuth range.
   // Avoid choosing an excessively coarse mip level for the vertical axis.
   float span=clamp(5.*length(vec2(dx.y,dy.y)),.001,.006);
   dx.x=clamp(dx.x,-span,span);dy.x=clamp(dy.x,-span,span);
   vec3 color=textureGrad(photo,uv,dx,dy).rgb;
   if(wireMix>0.){
     // The moving colour bands use the same source latitude as their gold outlines.
     float lat=abs(uv.y-.5);
     vec3 band=lat<.125?vec3(9.,39.,55.):lat<.1875?vec3(18.,49.,67.):vec3(12.,68.,83.);
     color=mix(color,band/255.,wireMix);
   }
   if(mode==3){
     vec3 normal=vec3(screen,depth);
     float light=max(dot(normal,normalize(vec3(-.38,.48,.87))),0.);
     vec3 halo=vec3(.25,.66,.91);
     vec3 space=vec3(.019,.047,.082)+vec3(.015,.055,.080)*exp(-rho*rho*.48);
     space+=halo*(.28*exp(-max(0.,rho-1.)*29.)+.055*exp(-max(0.,rho-1.)*4.));
     vec3 globe=color*(.66+.49*light)+halo*pow(1.-depth,3.)*.67;
     float edge=max(.0001,fwidth(rho));
     color=mix(space,globe,1.-smoothstep(1.-edge,1.+edge,rho));
   }
   // lines.z selects the gold parallels and must remain a binary flag.
   // Each layer fades with its own under-stroke. A disappearing gold
   // parallel must not turn into a white one as it passes 50% opacity.
   if((mode==1||mode==5)&&(lines.y*guideAlpha.y>0.||lines.z*guideAlpha.x>0.))
     color=guides(color,uv,lineDx,lineDy);
   float alpha=1.;
   if(mode==5&&!gl_FrontFacing){
     // Feather just the translucent overlap at the moving rear cut.
     float gap=.5-abs(uvw.x)/max(uvw.z,1.e-8);
     alpha=bend.w*mix(1.,smoothstep(0.,.092,gap),min(1.,3.*framing.z));
   }
   pixel=vec4(color*alpha,alpha);
 }`);
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
 gl.useProgram(pr);
 const loc=key=>gl.getUniformLocation(pr,key);
 const mode=loc('mode'),cam=loc('cam'),rot=loc('turnX');
 const bend=loc('bend'),lines=loc('lines'),framing=loc('framing');
 const wireMix=loc('wireMix'),guideAlpha=loc('guideAlpha');
 function shape(verts,indices,dynamic=false){
   const vao=gl.createVertexArray();gl.bindVertexArray(vao);
   const buffer=gl.createBuffer();
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,verts,dynamic?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
   gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,20,0);
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,20,8);
   gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
   return update=>{
     if(update){gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferSubData(gl.ARRAY_BUFFER,0,update)}
     gl.bindVertexArray(vao);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_INT,0);
   };
 }
 function createMesh(geometry){
 const verts=new Float32Array(4*181*181*5),indices=new Uint32Array(4*180*359*3);
 let p=0,k=0;
 for(const sy of [-1,1])for(const sx of [-1,1]){
  for(let j=0;j<=180;j++)for(let i=0;i<=180;i++){
    const g=(j*181+i)*2,n=p/5,w=j===180?0:1;
    verts[p++]=sx*geometry[g]/PI;verts[p++]=sy*geometry[g+1]/H;
    verts[p++]=w*sx*i/360;verts[p++]=.5-sy*j/360;verts[p++]=w;
    if(j===180||i===180)continue;
    // Mirroring a quadrant also reverses winding. Keep every open
    // triangle front-facing until its own part of the sheet curls back.
    const flip=sx!==sy;
    indices[k++]=n;indices[k++]=n+(flip?182:1);indices[k++]=n+(flip?1:182);
    if(j<179){indices[k++]=n;indices[k++]=n+(flip?181:182);indices[k++]=n+(flip?182:181)}
  }
 }
 // Reuse one GPU mesh as the slider moves. Topology and UVs never change.
 const renderShape=shape(verts,indices,true);
 let uploaded=geometry;
 return g=>{
   if(g===uploaded){renderShape();return}
   let k=0;
   for(const sy of [-1,1])for(const sx of [-1,1]){
     const side=halfMesh(g,sy);
     for(let i=0;i<side.length;i+=2){
       verts[k]=sx*side[i]/PI;verts[k+1]=sy*side[i+1]/H;k+=5;
     }
   }
   uploaded=g;renderShape(verts);
 };
 }
 const drawMesh=createMesh(rounded);
 const quad=shape(new Float32Array([-1,-1,0,0,1, 1,-1,0,0,1, 1,1,0,0,1, -1,1,0,0,1]),new Uint32Array([0,1,2,0,2,3]));
 const tex=gl.createTexture(),T=gl.TEXTURE_2D;
 gl.bindTexture(T,tex);
 gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
 if(aniso)gl.texParameterf(T,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
 const limit=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));
 function setPhoto(photo){
  if(photo.width>limit){
   const c=document.createElement('canvas');c.width=limit;c.height=limit/2;
   c.getContext('2d').drawImage(photo,0,0,c.width,c.height);photo=c;
  }
  gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);gl.generateMipmap(T);
  if(gl.getError())throw Error(msg('smallerPanorama'));
 }
 function render(target,view,o){
  const w=target.width,h=target.height;
  const path=view===0?o.travel:null;
  const state=path?{...o,front:path.yaw,tilt:path.pitch}:o;
  const rotate=view===0&&(path||o.tilt);
  const ctx=target.getContext('2d');
  ctx.save();ctx.clearRect(0,0,w,h);
  if(view===0&&!o.rect&&!path){
    ctx.scale(w,h);ctx.clip(outline(projection(o)));ctx.setTransform(1,0,0,1,0,0);
  }
  if(view===0&&o.wire&&!rotate){
    drawLines(ctx,w,h,{...o,grid:true,zones:true});ctx.restore();return;
  }
  if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
  gl.viewport(0,0,w,h);gl.uniform1i(mode,path?5:rotate?4:view);
  if(path)gl.uniform4f(bend,path.wrap,path.eye,path.radius,path.rear);
  gl.uniform3f(framing,path?.fit??1,path?.t??1,path?.lead??0);
  const gridOpacity=o.photo==='world' ? .56 : .77;
  gl.uniform4f(lines,initialFront(o.photo)/360,o.wire?1:o.grid?gridOpacity:0,
    o.zones||o.wire?1:0,Math.max(.43,Math.min(w/1440,h/810)));
  gl.uniform2f(guideAlpha,guideOpacity(o),guideOpacity(o,true));
  gl.uniform1f(wireMix,(view===0||view===1)&&o.wire?1:0);
  gl.uniform4f(cam,turn(rotate?state.front:o.yaw)*D,(rotate?state.tilt:o.pitch)*D,Math.tan(o.fov*D/2),w/h);
  gl.uniform1f(rot,turn(o.front)/360);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  if(path){
    // Opaque inside first. Only the parts that have physically turned
    // over are composited translucently over it. No duplicate front image.
    const mesh=projection(o);
    gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);drawMesh(mesh);
    if(path.rear>0){
      gl.cullFace(gl.FRONT);gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);drawMesh(mesh);
      gl.disable(gl.BLEND);
    }
    gl.disable(gl.CULL_FACE);
  }else if(view===0)drawMesh(projection(o));else quad();
  ctx.drawImage(surface,0,surface.height-h,w,h,0,0,w,h);
  if(view===0&&!path){
    if(o.wire)drawLines(ctx,w,h,{...state,grid:true,zones:true});
    else{
     if(o.grid||o.zones)drawLines(ctx,w,h,state);
     if(o.photo==='world'&&o.names)drawPlaces(ctx,w,h,state);
    }
  }else if(path&&o.photo==='world'&&o.names&&!o.wire&&path.wrap<.5){
    ctx.globalAlpha=1-2*path.wrap;
    drawPlaces(ctx,w,h,state);
  }
  ctx.restore();
 }
 return {setPhoto,render,limit,surface};
}
// The initial composition fixes the set of meridians to the source sphere.
// Only the cut moves. A longitude keeps its identity through an entire turn.
const initialFront=id=>catalogue[id]?.yaw??0;
// Sixteen 22.5° intervals. A meridian on the cut has two visible edges.
const longitudeSets=[[0,-22.5,22.5,-45,45,-67.5,67.5,-90,90,-112.5,112.5,-135,135,-157.5,157.5],[180]];
const longitudes=longitudeSets.flat();
function relativeLongitude(offset,o){
 const angle=turn(initialFront(o.photo)+offset-o.front);
 return Math.abs(angle-Math.round(angle))<1e-9?Math.round(angle):angle;
}
// A non-integer meridian crosses the diagonal inside every mesh cell.
// Emit that intersection as well as the two horizontal boundaries. At the
// last triangle the longitude coordinate collapses into the common pole.
function walkMeridian(g,angle,emit){
 const x=Math.abs(angle),i=Math.min(179,Math.floor(x)),f=x-i;
 const first=x===180?135:0;
 const kx=Math.sign(angle)*720/PI;
 for(const sy of [-1,1]){
  const ky=sy*720/PI;
  for(let j=first;j<=180;j++){
   const k=(181*j+i)*2;
   emit(j===first,kx*(g[k]+f*(g[k+2]-g[k])),ky*(g[k+1]+f*(g[k+3]-g[k+1])));
   if(f>0&&f<1&&j<179)emit(false,kx*(g[k]+f*(g[k+364]-g[k])),ky*(g[k+1]+f*(g[k+365]-g[k+1])));
  }
 }
}
// Project the original white geographic grid in the inverse camera frame.
// Refine at the cut until each half-line touches its own side of the rim.
function tiltedGrid(c,o,gold=false){
 const line=(constant,a,b,side)=>{
  // Parallels are invariant under yaw. Start on the optical axis and
  // sample the two halves separately. Signed zero in atan2 selects the
  // correct bank when a parallel opens at the end of the cut.
  const sample=t=>project(...(side?tiltRay(side*t,constant,-o.tilt):tiltRay(constant,t,-o.tilt)));
  const start=sample(a);
  c.moveTo(1440*start[0]-720,810*start[1]-405);
  function segment(t0,p,t1,q,level){
   const dx=1440*(p[0]-q[0]),dy=810*(p[1]-q[1]);
   const length2=dx*dx+dy*dy;
   // Also check short chords near the rim. A tightly turning ray can
   // have endpoints only a few pixels apart even at export resolution.
   if(level<13&&(length2>60||(length2>1&&Math.abs(p[1]-.5)>.32))){
    const t=(t0+t1)/2,r=sample(t);
    const cross=dx*810*(r[1]-p[1])-dy*1440*(r[0]-p[0]);
    if(length2>60||cross*cross>.0036*length2){
     segment(t0,p,t,r,level+1);segment(t,r,t1,q,level+1);
     return;
    }
   }
   c.lineTo(1440*q[0]-720,810*q[1]-405);
  }
  let last=start;
  for(let t=a+1;t<=b;t++){const q=sample(t);segment(t-1,last,t,q,0);last=q}
 };
 c.beginPath();
 if(!gold)for(const lon of longitudes){
  // At exact alignment this pair covers the full axis and both edges.
  // The edge strokes below are already clipped to the two halves.
  const angle=relativeLongitude(lon,o);
  if(angle===0){c.moveTo(0,-405);c.lineTo(0,405)}
  else if(Math.abs(angle)!==180)line(angle,-90,90,0);
 }
 const parallels=gold?sides:o.zones?rows:rows.concat(sides);
 for(const lat of parallels)for(const side of [-1,1]){
  line(lat,0,180,side);
  if(lat)line(-lat,0,180,side);
 }
}
// Keep grid-only inspection usable throughout a drag. Export states and
// all other callers without a transient opacity get the original artwork.
function guideOpacity(o,grid=false){
 return o.wire?1:clamp((grid?o.gridLineOpacity:null)??o.lineOpacity??1,0,1);
}
// Exactly the same reference curves as the terrain version, in a 1440 x 810 frame.
function drawLines(c,w,h,o){
 const gridAlpha=o.grid?guideOpacity(o,true):0,zoneAlpha=o.zones?guideOpacity(o):0;
 if(!gridAlpha&&!zoneAlpha)return;
 // The 45° and 67.5° boundaries use the same positions as the texture.
 const grid=projection(o),bound=grid;
 c.save();c.translate(w*.5,h*.5);c.scale(w/1440,h/810);c.lineJoin='round';c.lineCap='round';
 const baseAlpha=c.globalAlpha;
 c.globalAlpha=baseAlpha*gridAlpha;
 // Match the first frame of the rolling mesh. Leave the gold boundaries
 // at their original opacity, even at the centre of the picture.
 function depthInk(rgb,alpha){
  const gradient=c.createLinearGradient(-720,0,720,0);
  for(let i=-10;i<=10;i++){
   const q=clamp((Math.abs(i/10)-.12)/.82,0,1);
   const gain=.86+.205*q*q*(3-2*q);
   gradient.addColorStop((i+10)/20,'rgba('+rgb+','+Math.min(1,alpha*gain)+')');
  }
  return gradient;
 }
 const white=o.grid?depthInk('255,255,255',o.wire ? 1 : o.photo==='world' ? .56 : .77):null;
 const shadow=o.grid&&!o.wire?depthInk('4,21,34',.29):null;
 function ink(gold=false,width=1.72){
  if(o.wire){
   c.lineWidth=gold?2.4:width;c.strokeStyle=gold?'#ffce62':white;c.stroke();return;
  }
  c.lineWidth=gold?4.6:2.1;c.strokeStyle=gold?'rgba(35,21,0,.62)':shadow;c.stroke();
  c.lineWidth=gold?2.85:1.55;c.strokeStyle=gold?'#ffd06d':white;c.stroke();
 }
 // Use the actual fractional latitude in the texture. On the new rim the
 // mesh has convex conic constraints on both rows around the parallel.
 // Chain tangent quadratic segments through their chord midpoints, avoiding
 // the subpixel sawtooth caused by the mesh diagonal on fractional rows.
 function latitude(lat){
  const geometry=sides.includes(lat)?bound:grid;
  c.beginPath();
  if(!lat){c.moveTo(-720,0);c.lineTo(720,0);return}
  const j=Math.floor(2*lat),v=2*lat-j;
  for(const sy of [-1,1])for(const sx of [-1,1]){
   const kx=sx*720/PI,ky=sy*720/PI;
   const smooth=!o.rect&&lat<=61.875&&lat!==45;
   for(let i=0;i<=180;i++){
    const k=2*(181*j+i);
    if(smooth&&i===135){
      let x=kx*(geometry[k]+v*(geometry[k+362]-geometry[k]));
      let y=ky*(geometry[k+1]+v*(geometry[k+363]-geometry[k+1]));
      c.lineTo(x,y);
      for(let jx=136;jx<=180;jx++){
        const idx=2*(181*j+jx);
        const nx=kx*(geometry[idx]+v*(geometry[idx+362]-geometry[idx]));
        const ny=ky*(geometry[idx+1]+v*(geometry[idx+363]-geometry[idx+1]));
        c.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);
        x=nx;y=ny;
      }
      c.lineTo(x,y);break;
    }
    c[i?'lineTo':'moveTo'](kx*(geometry[k]+v*(geometry[k+362]-geometry[k])),
       ky*(geometry[k+1]+v*(geometry[k+363]-geometry[k+1])));
    if(v&&i<180)c.lineTo(kx*(geometry[k]+v*(geometry[k+364]-geometry[k])),
       ky*(geometry[k+1]+v*(geometry[k+365]-geometry[k+1])));
   }
  }
 }
 if(o.wire&&!o.tilt&&!o.travel){
  const geometry=bound;
  c.fillStyle='#092737';c.fillRect(-720,-405,1440,810);
  for(const s of [1,-1]){
   c.beginPath();c.moveTo(-720,-405*s);
   for(let i=-180;i<=180;i++){
    const k=(90*181+Math.abs(i))*2;
    c.lineTo(Math.sign(i)*geometry[k]*720/PI,-s*geometry[k+1]*720/PI);
   }
   c.lineTo(720,-405*s);c.closePath();c.fillStyle='#123143';c.fill();
  }
  // The paired half-rings share their diameter, so fill the entire
  // cap in one path to avoid an anti-aliased seam through the pole.
  for(const sy of [-1,1]){
   c.beginPath();
   for(let i=-180;i<=180;i++){
    const k=2*(135*181+Math.abs(i));
    c[i===-180?'moveTo':'lineTo'](Math.sign(i)*geometry[k]*720/PI,sy*geometry[k+1]*720/PI);
   }
   c.closePath();c.fillStyle='#0c4453';c.fill();
  }
 }
 if(gridAlpha&&o.tilt){
  tiltedGrid(c,o);ink();
 }else if(gridAlpha){
  const line=(start,x,y)=>start?c.moveTo(x,y):c.lineTo(x,y);
  for(const group of longitudeSets){
   c.beginPath();
   for(const offset of group)walkMeridian(grid,relativeLongitude(offset,o),line);
   ink(false,group[0]?1.72:1.91);
  }
  for(const lat of o.zones?rows:rows.concat(sides)){latitude(lat);ink()}
 }
 // On alignment the back meridian lands on both banks of the cut.
 // Trace the actual near/far outlines (including the displaced equator).
 // The clip takes half the stroke, so double its width. Fade by angular
 // distance, without snapping the panorama or changing horizontal speed.
 if(gridAlpha){
  const offset=o.front-initialFront(o.photo);
  const gap=Math.abs(offset-22.5*Math.round(offset/22.5));
  const opacity=1-easeArc((gap-.08)/.52);
  if(opacity>0){
   c.save();c.globalAlpha*=opacity;
   c.beginPath();
   for(const sx of [-1,1])for(const sy of [-1,1]){
    const g=halfMesh(grid,sy);
    for(let j=0;j<=135;j++){
     const k=362*j+360;
     c[j?'lineTo':'moveTo'](sx*g[k]*720/PI,-sy*g[k+1]*720/PI);
    }
   }
   if(!o.wire){c.lineWidth=4.2;c.strokeStyle=shadow;c.stroke()}
   c.lineWidth=o.wire?3.44:3.1;c.strokeStyle=white;c.stroke();
   c.restore();
  }
 }
 if(zoneAlpha){
  c.globalAlpha=baseAlpha*zoneAlpha;
  if(o.tilt){tiltedGrid(c,o,true);ink(true)}
  else for(const lat of sides){latitude(lat);ink(true)}
 }
 c.restore();
}




// Names remain on geographic coordinates while the surface rotates.
const translatedPlaces={
 "北美洲":["North America","北アメリカ","América del Norte"],
 "南美洲":["South America","南アメリカ","América del Sur"],
 "非洲":["Africa","アフリカ","África"],
 "亚洲":["Asia","アジア","Asia"],
 "欧洲":["Europe","ヨーロッパ","Europa"],
 "澳大利亚":["Australia","オーストラリア","Australia"],
 "南极洲":["Antarctica","南極大陸","Antártida"],
 "太平洋":["Pacific Ocean","太平洋","Océano Pacífico"],
 "印度洋":["Indian Ocean","インド洋","Océano Índico"],
 "北冰洋":["Arctic Ocean","北極海","Océano Ártico"],
 "大西洋":["Atlantic Ocean","大西洋","Océano Atlántico"]
};
const places=[
 ['北美洲',-103,39],['南美洲',-58,-12],['非洲',20,9],['亚洲',97,37],
 ['欧洲',24,52],['澳大利亚',134,-25],['南极洲',150,-82],
 ['太平洋',-173,12,1],['印度洋',77,-20,1],['北冰洋',128,84,1],
 ['大西洋',-39,18,1],['大西洋',-14,-11,1],['太平洋',-132,-16,1]
];
function drawPlaces(ctx,w,h,o){
 const at=(lon,lat)=>{
  const [u,v]=worldToChart(lon,lat,o),p=o.travel;
  if(!p)return [u,v];
  const [a,b]=tiltRay(turn(lon-o.front),lat,-o.tilt).map(x=>x*D);
  const [x,y]=foldRay(p,w/h,(2*u-1)*16/9,1-2*v,
    Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
  return [.5+x/2,.5-y/2];
 };
 ctx.save();ctx.scale(w/1440,h/810);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 const boxes=[];
 for(const [name,lon,lat,sea] of places){
  const [u,v]=at(lon,lat),x=1440*u,y=810*v;
  const lang=typeof uiLang==='undefined'?'en':uiLang;
  const label=lang==='zh-CN'?name:translatedPlaces[name][lang==='es'?2:lang==='ja'?1:0];
  const latin=lang==='en'||lang==='es';
  const sz=latin?(sea?20:label.length>11?23:26):sea?26:label.length>=4?26:32;
  ctx.font=(sea?'500 ':'650 ')+sz+'px "Segoe UI","Microsoft YaHei","PingFang SC",sans-serif';
  const title=latin?label:label.split('').join(sea?'  ':' '),r=ctx.measureText(title).width/2;
  if(y<15||y>795||Math.abs(x-720)+r+6>720*chord(projection(o),v+(v<.5?-14:14)/810))continue;
  if(boxes.some(([xx,yy,rr,key])=>Math.abs(x-xx)<rr+r+16&&Math.abs(y-yy)<38||(name===key&&Math.abs(x-xx)<760)))continue;
  boxes.push([x,y,r,name]);ctx.shadowBlur=sz*.18*w/1440;ctx.shadowColor=sea?'#062637':'#fffbe5';
  ctx.strokeStyle=sea?'#092638ab':'#fff7ddb0';ctx.lineWidth=sea?2.3:2.8;
  ctx.fillStyle=sea?'#cceaf2':'#192f33';ctx.strokeText(title,x,y);ctx.fillText(title,x,y);
 }
 ctx.restore();
}
function globePoint(u,v,aspect,yaw,pitch){
 const x=(2*u-1)*aspect/.915,y=(1-2*v)/.915,d=1-x*x-y*y;
 if(d<0)return null;
 const z=Math.sqrt(d),a=pitch*D,f=z*Math.cos(a)-y*Math.sin(a);
 return [turn(yaw+Math.atan2(x,f)/D),Math.atan2(z*Math.sin(a)+y*Math.cos(a),Math.hypot(x,f))/D];
}
function dragParallel(lat){
 if(Math.abs(lat)>=67.5)return null;
 let at=0;
 for(let i=1;i<=180;i++){
   const next=project(i,lat)[0]-.5;
   if(next-at<.00002)return null; // a turned-back or polar parallel
   at=next;
 }
 // Keep the horizontal drag scale fixed to the frame the user grabbed.
 // Recalculating against a new tilt causes sideways drift during a drag.
 return at>.145?{lat,half:at,mesh:geometry}:null;
}
function sweep(x,parallel){
 if(!parallel)return (x-.5)*360;
 const {lat,half,mesh}=parallel;
 const repeat=Math.floor((x-.5)/(2*half)+.5);
 const dx=x-.5-2*half*repeat;
 let l=0,r=180;
 for(let j=0;j<24;j++){
   const mid=(l+r)/2;
   if(project(mid,lat,mesh)[0]-.5<Math.abs(dx))l=mid;else r=mid;
 }
 return 360*repeat+Math.sign(dx)*(l+r)/2;
}
