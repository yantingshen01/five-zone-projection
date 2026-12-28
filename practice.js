'use strict';
// Optional, reversible practice in the real viewer. No separate rendering or altered gestures.
const practice=(()=>{
 const steps=[
  ['lessonDrag','lessonTurn'],
  ['lessonEnter','lessonView'],
  ['lessonBack','lessonMap'],
  ['lessonDone','lessonFinish']
 ];
 let saved=null,step=0;
 function prompt(index){
  step=index;
  $('lessonStep').textContent=index===3?msg('lessonComplete'):(index+1)+' / 3';
  const touch=matchMedia('(pointer:coarse)').matches&&(index===1||index===2);
  $('lessonHint').textContent=msg(steps[index][0]+(touch?'Touch':''));
  $('showMove').textContent=msg(steps[index][1]);
  $('showMove').title=index===3?msg('lessonRestore'):msg('lessonDemo');
 }
 function isolate(active){
  body.classList.toggle('practicing',active);
  each('header,aside,.adjust,.discover,.view-head,.toolrow',el=>el.inert=active);
  $('coach').hidden=!active;
  view.setAttribute('aria-describedby',active?'lessonHint':'guide');
 }
 function begin(){
  if(!photo||pendingScene||saved||exporting)return;
  $('helpSheet').close();
  dismissIssue();
  play(false);
  const snapshot={state:{...st},mode,journey:{...journey},zoom,offsetX,offsetY,focused:body.classList.contains('focus'),landscape:landscape.matches};
  if(snapshot.focused)focusView(false);
  saved=snapshot;
  mode=0;
  st.wire=false;
  previousTap=null;
  isolate(true);fresh();sync();prompt(0);
  view.focus({preventScroll:true});
  $('stage').scrollIntoView({block:'nearest'});
 }
 function end(){
  if(!saved)return;
  const snapshot=saved;
  saved=null;isolate(false);
  previousTap=null;leveling=null;
  start=null;pinch=null;contacts.clear();
  const focusAfter=snapshot.landscape!==landscape.matches?landscape.matches:snapshot.focused;
  if(focusAfter)focusView(true);
  mode=snapshot.mode;
  stopJourney();
  Object.assign(st,snapshot.state);
  Object.assign(journey,snapshot.journey);
  if(journey.stamp){journey.from=journey.value;journey.stamp=performance.now()}
  zoom=snapshot.zoom;offsetX=snapshot.offsetX;offsetY=snapshot.offsetY;
  setMesh();sync();transform();invalidate();
  view.focus({preventScroll:true});
  toast(msg('lessonRestored'));
 }
 function observe(action){
  if(!saved)return;
  if(mode===1&&step<2)prompt(2);
  else if(mode===0&&step===2)prompt(3);
  else if(action==='drag'&&step===0)prompt(1);
 }
 function init(){
  on('startPractice',begin);
  on('endPractice',end);
  on('showMove',()=>{
   if(step===0){st.front=turn(st.front+60);invalidate();prompt(1)}
   else if(step===1)switchMode(1);
   else if(step===2)switchMode(0);
   else end();
  });
  on('tryOnline',()=>{$('helpSheet').close();library.open('')});
  $('helpSheet').addEventListener('close',()=>{
   each('#helpSheet details',item=>item.open=false);
  });
  $('practicePhoto').onerror=()=>{$('practicePhoto').hidden=true};
 }
 function refresh(){
  $('startPractice').disabled=!photo||!!pendingScene||exporting;
  dragIntro.refresh();
  $('practicePhoto').hidden=false;
  $('practicePhoto').src=catalogue[st.photo].thumb||fileURL('thumbs/'+st.photo+'.jpg');
 }
 function help(){
  refresh();
  show('helpSheet');
  $('helpSheet').scrollTop=0;
 }
 return {init,observe,end,help,refresh,refreshLanguage:()=>prompt(step),get active(){return !!saved}};
})();

// Keep the tutorial in the same frame loop and projection as a real drag.
// The contact point is a geographic location, not a translation of the canvas.
const dragIntro=(()=>{
 const key='fivezone.drag-demo.v1';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const touch=matchMedia('(pointer: coarse)');
 let root,tip,caption,arrow,replay,watcher,timeout;
 let pending=false,loaded=false,run=null;
 const strokes=[[32,0],[0,-23],[-23,-18]];
 const lead=480,stroke=1630,release=460;
 const mouseIcon=`<svg class="demo-mouse" viewBox="0 0 36 42" aria-hidden="true">
  <path d="M3 3L31 22L18.9 23.6L25.8 36.5L19.1 40L12.4 27.1L4 36Z" fill="#fff" stroke="#11161e" stroke-width="2.6" stroke-linejoin="round"/>
 </svg>`;
 const thumbIcon=`<svg class="demo-thumb" viewBox="0 0 80 98" aria-hidden="true">
  <defs><linearGradient id="thumbFill" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#ffebd8" stop-opacity=".95"/><stop offset=".6" stop-color="#ffca94" stop-opacity=".72"/><stop offset="1" stop-color="#ffbd7c" stop-opacity=".35"/></linearGradient></defs>
  <path d="M45 99C35 88 30 77 26 65C23 54 19 48 12 39C5 30 1 20 5 12C9 3 20 1 29 7C39 13 42 23 50 32C58 40 62 49 70 51C78 53 84 52 90 47L93 102Z" fill="url(#thumbFill)" stroke="#fff" stroke-width="2.5"/>
  <path d="M11 14Q19 5 28 12Q35 19 35 27Q31 34 20 35Q9 27 11 14Z" fill="#fff" fill-opacity=".5" stroke="#fff" stroke-opacity=".88" stroke-width="1.5"/>
  <path d="M28 49Q39 49 47 39M32 53Q39 52 43 48" fill="none" stroke="#fff" stroke-linecap="round" stroke-width="1.9" opacity=".8"/>
 </svg>`;
 function init(){
  root=document.createElement('div');
  root.className='drag-demo';root.hidden=true;
  root.innerHTML=`<div class="demo-label" role="status"><b></b><span></span>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5"/></svg>
   </div><div class="demo-contact" aria-hidden="true">${mouseIcon}${thumbIcon}</div>`;
  port.append(root);
  caption=root.firstElementChild;tip=root.lastElementChild;
  arrow=caption.querySelector('svg');
  replay=document.createElement('button');
  replay.id='replayDrag';
  $('startPractice').after(replay);
  replay.onclick=()=>{$('helpSheet').close();begin()};
  try{if(localStorage.getItem(key)==='1')return}catch{}
  pending=true;
  watcher=new MutationObserver(schedule);
  watcher.observe($('language'),{attributes:true,attributeFilter:['aria-expanded']});
 }
 function refresh(){
  replay.textContent=msg('replayDrag');
  replay.hidden=!photo||!!pendingScene||exporting||mode!==0||!!st.travel||zoom!==1||!!st.tilt||st.wire;
 }
 function remember(){
  pending=false;
  clearTimeout(timeout);watcher?.disconnect();
  try{localStorage.setItem(key,'1')}catch{}
 }
 function schedule(){
  clearTimeout(timeout);
  if(!pending||!loaded||document.hidden||(!body.classList.contains('focus')&&$('language').getAttribute('aria-expanded')==='true'))return;
  timeout=setTimeout(begin,380);
 }
 function begin(){
  if(run||!photo||pendingScene||document.hidden||document.querySelector('dialog[open]')||mode!==0||st.travel||zoom!==1||st.wire||contacts.size)return;
  if(pending)remember();
  const still=motion.matches;
  run={front:st.front,tilt:st.tilt,stamp:null,still,dragging:false};
  caption.querySelector('b').textContent=still?'':msg('dragDemo');
  caption.querySelector('span').textContent=msg('dragMap');
  tip.hidden=still;
  root.classList.toggle('is-touch',touch.matches);
  root.hidden=false;
  if(still){
   root.style.opacity=1;
   arrow.style.transform='';
   run.timer=setTimeout(()=>stop(),3000);
  }
  invalidate();
 }
 function stop(keepView=false){
  if(!run)return;
  clearTimeout(run.timer);
  if(!keepView){st.front=run.front;st.tilt=run.tilt;setMesh()}
  root.hidden=true;
  run=null;invalidate();
 }
 function interrupt(e){
  if(!pending&&!run)return;
  if(pending&&e.target.closest?.('.language'))return;
  if(pending&&e.type==='keydown'&&['Tab','Shift'].includes(e.key))return;
  if(pending)remember();
  // On a real grab, pick up the precise view currently under the pointer.
  stop(e.target===view&&(e.type==='pointerdown'||e.type==='wheel'));
 }
 for(const name of ['pointerdown','keydown','wheel','dragenter','click']){
  window.addEventListener(name,interrupt,{capture:true,passive:true});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();schedule()});
 motion.addEventListener('change',()=>stop());
 function advance(time){
  if(!run||run.still)return;
  if(autoplay||mode!==0||st.travel||pendingScene||practice.active||document.querySelector('dialog[open]')){stop();return}
  run.stamp??=time;
  const elapsed=time-run.stamp,total=lead+strokes.length*stroke+release;
  if(elapsed>=total){stop();return}
  invalidate();
  root.style.opacity=clamp(Math.min(elapsed,total-elapsed)/200,0,1);
  const phase=clamp((elapsed-lead)/stroke,0,strokes.length);
  const step=Math.min(strokes.length-1,Math.floor(phase)),t=phase-step;
  // Two smooth lobes with zero speed at both ends. Finish at the exact
  // camera orientation we started with, even when frames are skipped.
  const wave=t===1?0:Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t)*3*Math.sqrt(3)/4;
  const [lon,lat]=strokes[step];
  st.front=turn(run.front+lon*wave);
  st.tilt=run.tilt+lat*wave;
  run.dragging=phase>0&&phase<strokes.length;
  root.classList.toggle('is-dragging',run.dragging);
  arrow.style.transform='rotate('+[0,90,135][step]+'deg)';
 }
 function position(){
  if(!run||run.still)return;
  const [u,v]=worldToChart(run.front,0,st);
  tip.style.transform='translate3d('+u*port.clientWidth+'px,'+v*port.clientHeight+'px,0)';
 }
 return {init,ready(){loaded=true;schedule()},refresh,advance,position,get dragging(){return !!run?.dragging}};
})();
