'use strict';
// Counts only actions from the fixed controls and the public photo catalogue.
// The day marker is not a visitor ID. No analytics cookies or third-party code.
window.mapUsage=(()=>{
 const hub='https://five-zone-panorama-l7mw.subtleflair32.chatgpt.site';
 const external=(location.origin==='https://yantingshen01.github.io'&&location.pathname.startsWith('/five-zone-projection/'))||
  location.origin==='https://thefan123-five-zone-projection.static.hf.space';
 if(window.embedded||location.protocol==='file:'||(!external&&location.origin!==hub&&!['localhost','127.0.0.1'].includes(location.hostname)))return null;
 const opt='five-zone.usage.off',daysKey='five-zone.usage.days';
 const box=document.getElementById('usageSwitch');
 const params=new URLSearchParams(location.search);
 const forbidden=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||params.get('stats')==='off';
 const known=new Set(['world',...panoramaIndex.map(row=>row[0]),...Object.values(catalogue).map(i=>i.source).filter(Boolean)]);
 const filters=['全部','自然','城市','室内','收藏'];
 const themes=['全部','内置','自然','城市','海岸','室内','夜景','天空'];
 let active=false,started=false,running=false,auth=null,sequence=1,timer=0,round=0,lastWheel=-1000;
 const used=new Set(),pending=new Map();
 function enabled(){try{return !forbidden&&localStorage.getItem(opt)!=='1'}catch{return !forbidden}}
 function read(){
  try{const items=JSON.parse(localStorage.getItem(daysKey)||'{}');if(items&&typeof items==='object'&&!Array.isArray(items))return items}catch{}
  return {};
 }
 function last(days,id){return Number.isSafeInteger(days[id])&&days[id]>=0?days[id]:0}
 function remember(days,items,day){
  if(!active)return;
  for(const id of items)days[id]=Math.max(day,last(days,id));
  for(const id of Object.keys(days))if(last(days,id)<day-90)delete days[id];
  try{localStorage.setItem(daysKey,JSON.stringify(days))}catch{}
 }
 async function locked(fn){
  let invoked=false;
  try{
   if(navigator.locks?.request)return await navigator.locks.request('five-zone.count',()=>{invoked=true;return fn()});
  }catch(err){if(invoked)throw err}
  return fn();
 }
 async function post(action,body){
  const res=await fetch((external?hub:'')+'/api/usage/'+action,{method:'POST',mode:external?'cors':'same-origin',credentials:external?'omit':'same-origin',
   cache:external?'default':'no-store',referrerPolicy:external?'no-referrer':'same-origin',keepalive:true,headers:{'Content-Type':'application/json','X-Map-Usage':'1'},
   signal:AbortSignal.timeout(6500),body:JSON.stringify(body)});
  if(!res.ok)throw Error('Counter unavailable');
  return res.json();
 }
 function stop(){
  round++;active=false;auth=null;clearTimeout(timer);timer=0;pending.clear();used.clear();
  pauseClock(false);counted=false;
 }
 function begin(){
  if(!started||active||!enabled()||document.visibilityState!=='visible')return;
  const version=++round,lang=document.documentElement.lang;
  active=true;sequence=1;refresh();
  locked(async()=>{
   if(!active||version!==round)return;
   const days=read(),metric='initial.'+lang;
   const result=await post('open',{lang,previous:last(days,'open'),previousLang:last(days,metric)});
   if(!active||version!==round)return;
   if(!result.token){stop();return}
   auth=result;
   remember(days,['open',metric],auth.day);
  }).then(()=>{if(pending.size)flush()}).catch(()=>{if(version===round)stop()});
 }
 function plan(delay=650){
  if(!timer)timer=setTimeout(flush,delay);
 }
 function event(id,once=false){
  if(!active||(once&&used.has(id)))return;
  if(!pending.has(id))pending.set(id,[id,0,used.has(id)?0:1]);
  pending.get(id)[1]=Math.min(500,pending.get(id)[1]+1);
  used.add(id);plan();
 }
 function engage(){event('active',true)}
 const interactions=new Set(['drag','pinch','wheel','doubleTap','less','more','soft','middle','box','shape','zones','grid','guides','save','mode0','mode1','mode2','focus','hd']);
 function action(id){
  engage();event('clicked',true);event('click.'+id);
  if(interactions.has(id)&&sceneKey&&sceneKey!=='world'&&clock!==null)event('interact.'+sceneKey);
 }
 function star(id){
  const key=catalogue[id]?.source;
  if(key&&key!=='world'&&known.has(key))event('interact.'+key);
 }
 function flush(){
  clearTimeout(timer);timer=0;
  if(!active||!auth||running||!pending.size)return;
  const version=round;
  running=true;
  locked(async()=>{
   if(!active||!auth||version!==round)return;
   const {token,day}=auth,days=read();
   const events=[];
   for(const [id,n,first] of pending.values()){
    events.push([id,n,first,first?Math.min(91,Math.max(0,day-last(days,id))):0]);
    pending.delete(id);
    if(events.length>=64)break;
   }
   const payload={token,seq:sequence,events};
   let answer;
   try{answer=await post('count',payload)}
   catch{if(!active||version!==round)return;answer=await post('count',payload)}
   if(!active||version!==round)return;
   if(answer.accepted!==sequence){stop();return}
   ++sequence;
   remember(days,events.map(item=>item[0]),day);
  }).catch(()=>{if(version===round)stop()}).finally(()=>{
   running=false;if(active&&pending.size)plan(document.hidden?0:300);
  });
 }
 function button(el){
  const {lang,mode,category,theme,id,slug}=el.dataset;
  if(lang){
   if(!['en','zh-CN','es','ja'].some(k=>used.has('chosen.'+k)))event('chosen.'+lang,true);
   return 'lang_'+lang;
  }
  if(mode!=null)return 'mode'+mode;
  if(category!=null)return 'cat'+filters.indexOf(category);
  if(theme!=null)return 'theme'+themes.indexOf(theme);
  if(el.classList.contains('bookmark'))return 'bookmark';
  if(el.classList.contains('close'))return 'close_'+el.closest('dialog')?.id;
  if(id)return 'sceneTile';
  if(slug)return 'onlineTile';
  if(el.classList.contains('license'))return 'license';
  if(el.matches('.provider,a[href^="https://polyhaven.com/hdris"]'))return 'provider';
  return el.id;
 }
 // Only aggregate time when the image is actually visible in the projection.
 // Never send a path, pasted URL, search text, local filename or wall-clock time.
 let sceneKey=null,automatic=false,counted=false,screen=false,viewState=null,leaving=false;
 let clock=null,heartbeat=0;
 function pauseClock(save=true){
  if(clock===null)return;
  const ticks=Math.floor(Math.min(30000,Math.max(0,performance.now()-clock))/100);
  clock=null;clearTimeout(heartbeat);
  if(save&&ticks&&active&&sceneKey){
   const key=(automatic?'baseTime.':'time.')+sceneKey;
   if(!pending.has(key))pending.set(key,[key,0,0]);
   const row=pending.get(key);
   row[1]=Math.min(3000,row[1]+ticks);
   plan();
  }
 }
 function refresh(){
  if(!viewState)return;
  const state=viewState();
  const visible=active&&sceneKey&&state.five&&state.ready&&screen&&!leaving&&!document.hidden&&
   !document.body.matches('.teaching,.practicing')&&!document.querySelector('dialog[open]')&&
   !document.getElementById('stage').hasAttribute('aria-busy');
  if(!visible)pauseClock();
  if(!state.five&&!state.guided)counted=false;
  if(!visible||clock!==null)return;
  if(!counted){event((automatic?'default.':'view.')+sceneKey);counted=true}
  clock=performance.now();
  heartbeat=setTimeout(()=>{pauseClock();refresh()},15000);
 }
 function scene(id,initial=false){
  pauseClock();
  const key=id==='world'?'world':catalogue[id]?.source;
  sceneKey=id!=='local'&&known.has(key)?key:null;
  automatic=initial;counted=false;
  if(!initial){
   engage();
   if(sceneKey)event('pic.'+sceneKey);
   else if(id==='local')event('imported',true);
  }
  refresh();
 }
 function setPreference(){
  box.checked=enabled();
  if(box.checked)begin();
  else {stop();try{localStorage.removeItem(daysKey)}catch{}}
 }
 function init(state){
  started=true;
  viewState=state||null;
  if(viewState){
   const changes=new MutationObserver(refresh);
   changes.observe(document.body,{attributes:true,attributeFilter:['class']});
   changes.observe(document.getElementById('stage'),{attributes:true,attributeFilter:['aria-busy']});
   for(const d of document.querySelectorAll('dialog'))changes.observe(d,{attributes:true,attributeFilter:['open']});
   const observer=new IntersectionObserver(([entry])=>{screen=entry.isIntersecting&&entry.intersectionRatio>0;refresh()});
   observer.observe(document.getElementById('view'));
  }
  box.disabled=forbidden;
  box.checked=enabled();
  box.onchange=()=>{
   try{if(box.checked)localStorage.removeItem(opt);else localStorage.setItem(opt,'1')}catch{}
   if(box.checked)begin();else {stop();try{localStorage.removeItem(daysKey)}catch{}}
  };
  window.addEventListener('storage',e=>{if(e.key===opt||e.key===null)setPreference()});
  document.addEventListener('click',e=>{
   if(!active||!e.isTrusted)return;
   const el=e.target.closest?.('button,a');
   if(!el||el.disabled)return;
   const key=button(el);
   if(key&&controlSet.has(key))action(key);
  },true);
  document.getElementById('shape').addEventListener('change',e=>{if(e.isTrusted)action('shape')});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pauseClock();flush()}else{begin();refresh()}});
  window.addEventListener('pagehide',()=>{leaving=true;pauseClock();flush()});
  window.addEventListener('pageshow',()=>{leaving=false;refresh()});
  begin();
 }
 const controlSet=new Set(["drag","pinch","wheel","doubleTap","play","reset","less","more","focus","return","mode0","mode3","mode1","mode2","up","flat","down","reverse","center","enter","soft","middle","box","shape","guides","zones","grid","names","wire","defaults","language","languageClose","lang_en","lang_zh-CN","lang_ja","lang_es","info","startDragDemo","dragGotIt","skipDragDemo","replayDrag","startPractice","showMove","endPractice","options","help","close_helpSheet","close_settings","explorePhotos","shufflePhoto","libraryHome","havenWindow","sceneDetails","favorite","bookmark","sceneTile","prev","next","all","albumOnline","searchOnline","close_album","close_detailsSheet","openSource","copySource","cat0","cat1","cat2","cat3","cat4","browse","tryOnline","onlineTile","applyLink","resetSearch","moreScenes","retryThumbs","provider","license","theme0","theme1","theme2","theme3","theme4","theme5","theme6","theme7","close_online","import","change","save","exportHD","download","share","close_result","hd","cancelLoad","retry","another","original","dismissError","skipHD","startHD","close_confirmHD"]);
 return {init,action,engage,scene,refresh,star,once:key=>event(key,true),exported:()=>event('exported'),
  wheel(){const now=performance.now();if(now-lastWheel>320)action('wheel');lastWheel=now}};
})();
