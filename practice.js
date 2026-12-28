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
