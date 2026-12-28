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
 const key='fivezone.drag-demo.v2';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const touch=matchMedia('(pointer: coarse)');
 let root,tip,caption,arrow,replay,watcher,timeout,welcome,resize;
 let pending=false,loaded=false,run=null,nextStep=0;
 const strokes=[[32,0],[0,-23]];
 const lead=350,stroke=1850,release=400;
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
  welcome=document.createElement('dialog');
  welcome.id='dragWelcome';
  welcome.setAttribute('aria-labelledby','dragTitle');
  welcome.innerHTML=`<h2 id="dragTitle"></h2>
    <button id="startDragDemo" class="primary">${icon('play')}<span></span></button>
    <button id="dragGotIt" class="primary" hidden></button>
    <button id="skipDragDemo">${icon('close')}</button>`;
  body.append(welcome);
  $('startDragDemo').onclick=$('dragGotIt').onclick=proceed;
  function skip(){window.mapUsage?.engage();window.mapUsage?.once('skipped');stop()}
  $('skipDragDemo').onclick=skip;
  welcome.oncancel=e=>{e.preventDefault();skip()};
  // The browser routes clicks on the inert page to the dialog backdrop.
  // Only the map is a second target. Never forward this tap to the canvas.
  welcome.onclick=e=>{
   if(e.target!==welcome)return;
   const r=port.getBoundingClientRect();
   if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)proceed();
  };
  resize=new ResizeObserver(placePrompt);
  window.addEventListener('resize',placePrompt);
  window.addEventListener('scroll',placePrompt,{passive:true});
  replay=document.createElement('button');
  replay.id='replayDrag';
  $('startPractice').after(replay);
  replay.onclick=()=>{$('helpSheet').close();begin(0)};
  try{if(localStorage.getItem(key)==='1')return}catch{}
  pending=true;
  // A tap can simply dismiss the language picker. A genuine drag or pinch
  // already demonstrates that the visitor has taken control.
  view.addEventListener('pointermove',userMoved);
  watcher=new MutationObserver(schedule);
  watcher.observe($('language'),{attributes:true,attributeFilter:['aria-expanded']});
 }
 function refresh(){
  replay.textContent=msg('replayDrag');
  replay.hidden=!photo||!!pendingScene||exporting||mode!==0||!!st.travel||zoom!==1||!!st.tilt||st.wire;
 }
 function userMoved(){
  if(start?.moved||pinch?.moved)remember();
 }
 function remember(){
  pending=false;
  view.removeEventListener('pointermove',userMoved);
  clearTimeout(timeout);watcher?.disconnect();
  try{localStorage.setItem(key,'1')}catch{}
 }
 function schedule(){
  clearTimeout(timeout);
  if(!pending||!loaded||document.hidden||welcome.open||(!body.classList.contains('focus')&&$('language').getAttribute('aria-expanded')==='true'))return;
  timeout=setTimeout(()=>{
   if(available()&&!autoplay&&!practice.active)prompt(0);
  },600);
 }
 function available(){
  return !run&&photo&&!pendingScene&&!document.hidden&&!document.querySelector('dialog[open]')&&mode===0&&!st.travel&&zoom===1&&!st.wire&&!contacts.size;
 }
 function placePrompt(){
  if(!welcome.open)return;
  const map=port.getBoundingClientRect(),stage=$('stage').getBoundingClientRect();
  const w=welcome.offsetWidth,h=welcome.offsetHeight;
  const x=map.left+(map.width-w)/2;
  const y=Math.min(map.bottom+14,stage.bottom-h-5,window.innerHeight-h-10);
  welcome.style.left=Math.round(clamp(x,6,document.documentElement.clientWidth-w-6))+'px';
  welcome.style.top=Math.round(Math.max(6,y))+'px';
 }
 // 0 invites the visitor, 1 and 2 wait for acknowledgement after each axis.
 function prompt(step){
  nextStep=step;
  const coarse=touch.matches;
  const hint=step===1?'dragNext':'dragFinish';
  $('dragTitle').textContent=step?msg(hint+(coarse?'Touch':'')):msg('dragIntroTitle');
  $('startDragDemo').hidden=!!step;
  $('startDragDemo').querySelector('span').textContent=msg(coarse?'dragTap':'dragStart');
  $('dragGotIt').hidden=!step;
  $('dragGotIt').textContent=msg('dragDone');
  $('skipDragDemo').hidden=step===strokes.length;
  $('skipDragDemo').title=msg('dragSkip');
  $('skipDragDemo').setAttribute('aria-label',msg('dragSkip'));
  body.classList.add('teaching');
  welcome.showModal();
  if(step===0)window.mapUsage?.once('shown');
  resize.observe(port);resize.observe(welcome);
  placePrompt();
 }
 function closePrompt(){
  resize.disconnect();
  if(welcome.open)welcome.close();
 }
 function proceed(){
  window.mapUsage?.engage();
  closePrompt();
  if(nextStep===strokes.length){window.mapUsage?.once('completed');stop()}
  else begin(nextStep);
 }
 function begin(step){
  if(!available()){stop();return}
  if(step===0)window.mapUsage?.once('started');
  if(pending)remember();
  const still=motion.matches;
  run={front:st.front,tilt:st.tilt,stamp:null,step,still,dragging:false};
  body.classList.add('teaching');
  caption.querySelector('b').textContent=msg('dragDemo')+' '+(step+1)+'/2';
  caption.querySelector('span').textContent=msg(step?'dragVertical':'dragHorizontal');
  arrow.style.transform=step?'rotate(90deg)':'';
  tip.hidden=still;
  root.classList.toggle('is-touch',touch.matches);
  root.classList.remove('is-dragging');
  root.style.opacity=still?1:0;
  root.hidden=false;
  if(still)run.timer=setTimeout(finishStroke,2400);
  invalidate();
 }
 function endStroke(keepView){
  if(!run)return;
  clearTimeout(run.timer);
  if(!keepView){st.front=run.front;st.tilt=run.tilt;setMesh()}
  root.hidden=true;
  run=null;invalidate();
 }
 function finishStroke(){
  const next=run.step+1;
  endStroke(false);
  prompt(next);
 }
 function stop(keepView=false){
  if(welcome.open&&pending)remember();
  closePrompt();
  endStroke(keepView);
  body.classList.remove('teaching');
 }
 function interrupt(e){
  if(welcome?.open||(!pending&&!run))return;
  if(pending&&(e.target.closest?.('.language')||e.type==='click'))return;
  if(pending&&$('language').getAttribute('aria-expanded')==='true'&&
    (e.key==='Escape'||(e.type==='pointerdown'&&!e.target.closest?.('button,input,a'))))return;
  if(pending&&e.type==='keydown'&&['Tab','Shift'].includes(e.key))return;
  if(pending)remember();
  // On a real grab, pick up the precise view currently under the pointer.
  stop(e.target===view&&(e.type==='pointerdown'||e.type==='wheel'));
 }
 for(const name of ['pointerdown','keydown','wheel','dragenter','click']){
  window.addEventListener(name,interrupt,{capture:true,passive:true});
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)stop();schedule()});
 motion.addEventListener('change',()=>stop());
 function advance(time){
  if(!run||run.still)return;
  if(autoplay||mode!==0||st.travel||pendingScene||practice.active||document.querySelector('dialog[open]')){stop();return}
  run.stamp??=time;
  const elapsed=time-run.stamp,total=lead+stroke+release;
  if(elapsed>=total){finishStroke();return}
  invalidate();
  root.style.opacity=clamp(Math.min(elapsed,total-elapsed)/200,0,1);
  const t=clamp((elapsed-lead)/stroke,0,1);
  // Two smooth lobes with zero speed at both ends. Finish at the exact
  // camera orientation we started with, even when frames are skipped.
  const wave=t===1?0:Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t)*3*Math.sqrt(3)/4;
  const [lon,lat]=strokes[run.step];
  st.front=turn(run.front+lon*wave);
  st.tilt=run.tilt+lat*wave;
  run.dragging=t>0&&t<1;
  root.classList.toggle('is-dragging',run.dragging);
 }
 function position(){
  if(!run||run.still)return;
  const [u,v]=worldToChart(run.front,0,st);
  tip.style.transform='translate3d('+u*port.clientWidth+'px,'+v*port.clientHeight+'px,0)';
 }
 return {init,ready(){loaded=true;schedule()},refresh,advance,position,get dragging(){return !!run?.dragging}};
})();
