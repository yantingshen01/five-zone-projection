// Run node docs/figure.cjs to regenerate the diagram from the app itself.
'use strict';
const {readEngine} = require('../tests/math.cjs');
const path = require('node:path');
const fs = require('node:fs');

function draw(e) {
  const D = Math.PI / 180;
  const thin = '#bbdaec', gold = '#ffcf73', mid = '#17506b', belt = '#0f354c', cap = '#076f79';
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1260 350" width="1260" height="350" role="img" aria-labelledby="title desc">',
    '<title id="title">Five-Zone Projection</title>',
    '<desc id="desc">Four parallels at latitudes ±45° and ±67.5° on the source sphere and the corresponding level views in the 16∶9 round and rectangular layouts.</desc>',
    '<rect width="1260" height="350" rx="14" fill="#0c151f"/>',
    '<g font-family="Arial, sans-serif" text-anchor="middle" font-size="21" fill="#e9f5ff" stroke-linejoin="round" stroke-linecap="round">'
  ];
  function label(x,y,text,extra='') {
    svg.push('<text x="'+x+'" y="'+y+'" '+extra+'>'+text+'</text>');
  }
  function curve(points,color=thin,w=.95,fill='none',opacity=1,close=false) {
    const coords = points.map(p => p.map(x => +x.toFixed(2)).join(',')).join(' ');
    svg.push('<path d="M'+coords+(close?'Z':'')+'" fill="'+fill+'" stroke="'+color+
      '" stroke-width="'+w+'" opacity="'+opacity+'"/>');
  }
  function band(points,color) { curve(points,'none',0,color,1,true); }
  const range=(from,to,step,fn)=>Array.from({length:Math.floor((to-from)/step)+1},(_,i)=>fn(from+step*i));

  // Orthographic view of the front hemisphere.
  const R=116, cy=164, cx=198;
  const globe=(a,b)=>[cx+R*Math.cos(b*D)*Math.sin(a*D),cy-R*Math.sin(b*D)];
  const strip=(start,end)=>range(start,end,.5,t=>globe(90,t))
    .concat(range(-end,-start,.5,t=>globe(-90,-t)));
  band(strip(-90,90),mid);
  band(strip(-45,45),belt);
  band(strip(67.5,90),cap);
  band(strip(-90,-67.5),cap);
  for(let n=-60;n<=60;n+=30)curve(range(-90,90,2,t=>globe(n,t)),thin,.9,'none',.8);
  for(let b=-75;b<=75;b+=15)if(Math.abs(b)!==45)
    curve([globe(-90,b),globe(90,b)],thin,.9,'none',.8);
  for(const b of [-67.5,-45,45,67.5]){
    const [x,y]=globe(-90,b);
    curve([[83,y],[x-4,y]],gold,1,'none',.6);
    curve([[x,y],globe(90,b)],gold,2.2);
    label(76,y+6,(''+b).replace('-','−')+'°','font-size="17" text-anchor="end" fill="'+gold+'"');
  }
  curve(strip(-90,90),thin,1.2,'none',1,true);
  label(cx,321,'Globe');

  for(const [shape,center,name] of [[0,550,'Round · 16∶9'],[100,1002,'Rectangle · 16∶9']]){
    const g=e.projection({shape,tilt:0});
    const map=(lon,lat)=>{
      const [u,v]=e.project(lon,lat,g);
      return [center+(u-.5)*412,cy+(v-.5)*412*9/16];
    };
    const parallel=b=>range(-180,180,2,t=>map(t,b));
    const meridian=(a,h)=>range(-h,h,.5,t=>map(a,t));
    const rim=meridian(180,67.5).concat(meridian(-180,67.5).reverse());
    band(rim,mid);
    band(parallel(45).concat(meridian(180,45).reverse(),parallel(-45).reverse(),meridian(-180,45)),belt);
    for(const b of [-67.5,67.5])band(parallel(b),cap);
    for(let n=-150;n<=150;n+=30)curve(range(-90,90,1,t=>map(n,t)),thin,.9,'none',.8);
    for(let b=-75;b<=75;b+=15)if(Math.abs(b)!==45)curve(parallel(b),thin,.9,'none',.8);
    for(const sign of [-1,1])curve(range(67.5,90,.5,t=>map(180,sign*t)),thin,.9,'none',.8);
    for(const b of [-67.5,-45,45,67.5])curve(parallel(b),gold,2.2);
    curve(rim,thin,1.2,'none',1,true);
    label(center,321,name);
  }
  svg.push('</g></svg>');
  return svg.join('\n')+'\n';
}

module.exports = draw;
if (require.main === module)
  fs.writeFileSync(path.join(__dirname,'five-zones-v2.svg'),draw(readEngine()));
