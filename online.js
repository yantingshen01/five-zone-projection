'use strict';
// Build a compact, local search index. Only the displayed thumbnails use the network.
const library = (() => {
 const sceneBySlug=new Map(Object.entries(catalogue).filter(([id])=>id!=='world').map(([id,entry])=>[entry.source,id]));
 const bundled=new Set(panoramaIndex.slice(0,13).map(row=>row[0]));
 const rows=new Map(panoramaIndex.map(row=>[row[0],row]));
 // Ignore the retired photo even in bookmarks, older history and pasted links.
 const valid=slug=>slug!=='ushaka_sea_world_aquarium'&&/^[a-z0-9_-]{1,100}$/.test(slug);
 const historyKey='fivezone.recent.v1';
 let recent=[];
 const cdn=(key,w)=>'https://cdn.polyhaven.com/asset_img/primary/'+key+'.png?width='+w+'&format=jpg';
 const original=key=>'https://dl.polyhaven.org/file/ph-assets/HDRIs/extra/Tonemapped%20JPG/'+key+'.jpg';
 const label=slug=>{
  const row=rows.get(slug);
  const fallback=row?.[uiLang==='zh-CN'?1:4]||slug.replaceAll('_',' ').replace(/\b[a-z]/g,c=>c.toUpperCase());
  return sceneLabel(slug,fallback);
 };
 function updateTitles(){
  for(const [id,entry] of Object.entries(catalogue))entry.title=label(entry.source||id);
 }
 updateTitles();
 const sourceName=slug=>rows.get(slug)?.[4]||'';
 const asId=slug=>sceneBySlug.get(slug)||'ph-'+slug;
 function thumbnail(key){
  const id=sceneBySlug.get(key);
  if(id)return fileURL('thumbs/'+id+'.jpg');
  return bundled.has(key)?fileURL('online/thumbs/'+key+'.jpg'):cdn(key,480);
 }
 function register(slug){
  const id=asId(slug);
  if(!catalogue[id])catalogue[id]={source:slug,title:label(slug),yaw:0,online:true,thumb:thumbnail(slug)};
  return id;
 }
 // A shared scene link can only point to a photograph shipped with the viewer.
 function entryScene(slug){
  return sceneBySlug.get(slug)||(bundled.has(slug)?register(slug):'world');
 }
 function addToScenes(id){
  if(order.includes(id))return;
  insertScene(id);
  const tags=rows.get(catalogue[id].source)?.[2]||'';
  for(const category of ['自然','城市','室内'])if(tags.includes(category))groups[category].push(id);
 }
 function remember(id){
  if(!catalogue[id].online)return;
  try{
   const latest=JSON.parse(localStorage.getItem(historyKey));
   if(Array.isArray(latest))recent=latest.filter(onlineId);
  }catch{}
  recent=[id,...recent.filter(key=>key!==id)].slice(0,12);
  try{localStorage.setItem(historyKey,JSON.stringify(recent))}catch{}
 }
 const onlineId=id=>typeof id==='string'&&id.startsWith('ph-')&&valid(id.slice(3));
 function restoreFavorite(id){
  if(!onlineId(id)||asId(id.slice(3))!==id)return false;
  addToScenes(register(id.slice(3)));
  return true;
 }
 function restore(){
  // Save only identifiers. Neither a local photo nor an arbitrary URL is persisted.
  const stored=key=>{try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))return a}catch{}return []};
  recent=stored(historyKey).filter(onlineId).slice(0,12);
  for(const id of [...new Set([...recent,...stored(favKey).filter(onlineId)])].reverse()){
   restoreFavorite(id);
  }
 }
 // Accept asset pages (including language prefixes) and official JPEG links only.
 // Never make a request to a host supplied by the visitor.
 function parseLink(text){
  try{
   const url=new URL(/^https?:\/\//i.test(text)?text:'https://'+text);
   if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.port)return;
   let match;
   if(['www.polyhaven.com','polyhaven.com'].includes(url.hostname))
    match=url.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]{2,4})?\/)?a\/([a-z0-9_-]+)\/?$/i);
   if(['cdn.polyhaven.com','cdn.polyhaven.org'].includes(url.hostname))
    match=decodeURIComponent(url.pathname).match(/^\/asset_img\/(?:primary|thumbs|renders)\/([a-z0-9_-]+)\.(?:png|jpe?g|webp|avif)$/i);
   if(url.hostname==='dl.polyhaven.org')
    match=decodeURIComponent(url.pathname).match(/^\/file\/ph-assets\/HDRIs\/extra\/Tonemapped JPG\/([a-z0-9_-]+)\.jpg$/i);
   if(match&&valid(match[1].toLowerCase()))return match[1].toLowerCase();
  }catch{}
 }
 async function readImage(response,progress){
  const max=80000000;
  const length=Number(response.headers.get('content-length'))||0;
  const type=response.headers.get('content-type')?.split(';')[0]||'';
  if(!response.ok||!type.startsWith('image/'))throw Error('Image unavailable');
  if(length>max)throw Error('Image too large');
  if(!response.body?.getReader){
   const blob=await response.blob();
   if(blob.size>max)throw Error('Image too large');
   return blob;
  }
  const reader=response.body.getReader(),chunks=[];
  let loaded=0,last=0;
  try{
   for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    loaded+=value.byteLength;
    if(loaded>max){await reader.cancel();throw Error('Image too large')}
    chunks.push(value);
    if(performance.now()-last>150||loaded===length){
     progress(loaded,length);
     last=performance.now();
    }
   }
  }finally{reader.releaseLock()}
  return new Blob(chunks,{type});
 }
 async function request(url,signal,hd,progress){
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  const cancelled=()=>{if(signal.aborted)throw new DOMException('Cancelled','AbortError')};
  cancelled();
  signal.addEventListener('abort',cancel,{once:true});
  const timer=setTimeout(cancel,hd?55000:16000);
  try{
   const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
   const blob=await readImage(response,progress);
   clearTimeout(timer);
   cancelled();
   if(hd&&window.createImageBitmap){
    const limit=Math.min(gpu.limit,4096);
    const bitmap=await createImageBitmap(blob,{resizeWidth:limit,resizeQuality:'high'});
    try{
     cancelled();
     if(Math.abs(bitmap.width/bitmap.height-2)>.025)throw Error('Invalid ratio');
     // Some mobile browsers ignore bitmap resize options. Bound the canvas too.
     const canvas=document.createElement('canvas');
     canvas.width=Math.min(bitmap.width,limit);
     canvas.height=Math.round(canvas.width/2);
     canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
     return canvas;
    }finally{bitmap.close()}
   }
   const src=URL.createObjectURL(blob);
   try{return await decodePhoto(src)}finally{URL.revokeObjectURL(src)}
  }finally{
   clearTimeout(timer);controller.abort();signal.removeEventListener('abort',cancel);
  }
 }
 async function load(key,signal,hd=false,progress=()=>{}){
  if(hd)return request(original(key),signal,true,progress);
  if(bundled.has(key))return decodePhoto(fileURL('online/full/'+key+'.jpg'));
  // A slow preview should never silently trigger a much larger original download.
  return request(cdn(key,1920),signal,false,progress);
 }
 // Index all bundled display names once, so switching languages never invalidates a search.
 const search=makePanoramaSearch(panoramaIndex,new Map(panoramaIndex.map(([slug])=>[slug,sceneAliases(slug)])));
 let theme='全部',matches=[],count=0,link,initialized=false,searchTimer,position=null;
 const offline=()=>!!window.embedded&&!navigator.onLine;
 const available=key=>bundled.has(key)||sceneBySlug.has(key);
 function markFavorite(button,slug){
  const id=asId(slug);
  // A pasted slug may not actually exist. Wait for a successful load.
  button.hidden=!rows.has(slug)&&!order.includes(id);
  markBookmark(button,id,label(slug));
 }
 function refreshFavorites(){
  if(!$('online').open)return;
  each('#onlineResults [data-slug]',b=>markFavorite(b.nextElementSibling,b.dataset.slug));
 }
 function open(query){
  if($('album').open)$('album').close();
  const resume=position;
  show('online');
  if(!initialized||link||typeof query==='string'){
   $('onlineSearch').value=typeof query==='string'?query:'';
   theme='全部';filter();initialized=true;
  }else{
   each('#onlineResults [data-slug]',b=>{
    b.setAttribute('aria-pressed',asId(b.dataset.slug)===st.photo);
    markFavorite(b.nextElementSibling,b.dataset.slug);
   });
   if(resume){
    // showModal can scroll the old focused row out of sight. Restore the exact
    // offset, and use the chosen photo as an anchor if the column count changed.
    const dialog=$('online');
    dialog.scrollTop=resume.top;
    const tile=resume.slug&&dialog.querySelector('[data-slug="'+resume.slug+'"]');
    if(tile){
     const r=tile.getBoundingClientRect();
     const start=dialog.querySelector('.online-head').getBoundingClientRect().bottom;
     const end=dialog.getBoundingClientRect().bottom;
     if(r.top<start-1||r.bottom>end+1)dialog.scrollTop+=(r.top+r.bottom-start-end)/2;
    }
   }
  }
 }
 function choose(slug){
  if(!valid(slug))return;
  if($('online').open){
   position={top:$('online').scrollTop,slug};
   $('online').close();
  }
  if(mode!==0)switchMode(0);
  select(register(slug));
 }
 function openLink(text){
  const key=parseLink(text);
  if(!key)return false;
  choose(key);
  return true;
 }
 function append(){
  const fragment=document.createDocumentFragment();
  for(const key of matches.slice(count,count+24)){
   const b=galleryTile(asId(key),catalogue[asId(key)]?.title||label(key),thumbnail(key));
   const originalTitle=sourceName(key);
   if(originalTitle&&originalTitle!==b.title)b.title+=' · '+originalTitle;
   delete b.dataset.id;
   b.dataset.slug=key;
   const wrapper=withBookmark(b,()=>{
    const id=register(key);
    if(!order.includes(id)){addToScenes(id);addSceneTile(id)}
    toggleFavorite(id);
   });
   markFavorite(b.nextElementSibling,key);
   b.onclick=()=>choose(key);
   b.draggable=true;
   b.querySelector('img').onerror=()=>{
    if(!b.isConnected)return;
    b.classList.add('unavailable');$('networkNotice').hidden=false;
   };
   fragment.append(wrapper);
   count++;
  }
  $('onlineResults').append(fragment);
  $('moreScenes').hidden=count>=matches.length;
  $('moreScenes').textContent=msg('loadMore',{count:count.toLocaleString(uiLang)});
 }
 const isLink=text=>/^(https?:|[\w.-]*polyhaven\.(?:com|org)\/)/i.test(text);
 function filter(){
  clearTimeout(searchTimer);
  position=null;
  const text=$('onlineSearch').value.trim();
  const looksLikeURL=isLink(text);
  link=looksLikeURL?parseLink(text):undefined;
  $('applyLink').hidden=!link;
  matches=looksLikeURL?(link?[link]:[]):search(text,theme==='内置'?'全部':theme);
  if(!text&&theme==='全部')matches=orderedGallery(matches);
  if((offline()||theme==='内置')&&!looksLikeURL)matches=matches.filter(available);
  each('#themes button',b=>{
   b.setAttribute('aria-pressed',b.dataset.theme===theme&&!looksLikeURL);
  });
  resultLabels(looksLikeURL);
  $('networkNotice').hidden=true;
  if(thumbnailObserver)each('#onlineResults img[data-src]',im=>thumbnailObserver.unobserve(im));
  $('onlineResults').replaceChildren();
  count=0;
  $('online').scrollTop=0;
  append();
 }
 function resultLabels(looksLikeURL){
  $('matches').textContent=msg(matches.length===1?'match':'matches',{count:matches.length.toLocaleString(uiLang)});
  $('noMatches').hidden=!!matches.length;
  $('resetSearch').hidden=!!matches.length;
  $('noMatches').textContent=looksLikeURL?msg('linkError',{url:'https://polyhaven.com/a/kiara_8_sunset'}):
   offline()?msg('offlineEmpty'):msg('onlineEmpty');
 }
 function displayTotals(){
   const local=offline();
   $('totalOnline').textContent=msg(local?'offlineCount':'onlineCount',{count:(local?bundled.size+sceneBySlug.size:rows.size).toLocaleString(uiLang)});
   $('onlineTitle').textContent=msg(local?'offlineTitle':'onlineTitle');
 }
 function connectionChanged(){
   if(navigator.onLine)each('.gallery [data-id].unavailable',b=>{
    const img=b.querySelector('img');
    b.classList.remove('unavailable');
    img.src=img.src;
   });
   displayTotals();
   if($('online').open)filter();
   else initialized=false;
 }
 function themeLabel(b){
  b.textContent=categoryLabel(b.dataset.theme);
  if(b.dataset.theme==='内置')b.title=msg('bundledCount',{count:bundled.size+sceneBySlug.size});
 }
 function refreshLanguage(){
  updateTitles();
  each('#themes button',themeLabel);
  displayTotals();
  if(!initialized)return;
  // Keep mounted tiles, current results and scroll position, even in a closed dialog.
  each('#onlineResults [data-slug]',b=>{
   const name=label(b.dataset.slug),original=sourceName(b.dataset.slug);
   b.title=original&&original!==name?name+' · '+original:name;
   b.querySelector('span').textContent=name;
   markFavorite(b.nextElementSibling,b.dataset.slug);
  });
  resultLabels(isLink($('onlineSearch').value.trim()));
  $('moreScenes').textContent=msg('loadMore',{count:count.toLocaleString(uiLang)});
 }
 function init(){
  $('cover').fetchPriority='low';$('cover').src=fileURL('online/thumbs/kiara_8_sunset.jpg');
  window.addEventListener('online',connectionChanged);
  window.addEventListener('offline',connectionChanged);
  connectionChanged();
  on('browse',()=>open());
  document.querySelector('.discover .provider').onclick=()=>open('');
  $('libraryHome').onclick=()=>{
   $('online').classList.toggle('expanded');
   $('libraryHome').setAttribute('aria-pressed',$('online').classList.contains('expanded'));
   $('onlineSearch').value='';theme='全部';filter();
  };
  $('online').addEventListener('scroll',()=>{
   if($('online').open)position={top:$('online').scrollTop};
  },{passive:true});
  for(const id of ['albumOnline','searchOnline'])on(id,()=>open($('search').value.trim()));
  on('resetSearch',()=>{$('onlineSearch').value='';theme='全部';filter()});
  for(const name of ['全部','内置','自然','城市','海岸','室内','夜景','天空']){
   const b=document.createElement('button');b.dataset.theme=name;
   themeLabel(b);
   b.onclick=()=>{
    if(/^(https?:|[\w.-]*polyhaven\.)/i.test($('onlineSearch').value.trim()))$('onlineSearch').value='';
    theme=name;filter();
   };
   $('themes').append(b);
  }
  // Do not start loading a screen of thumbnails for every syllable during IME input.
  const queueSearch=e=>{
   clearTimeout(searchTimer);
   if(e.isComposing)return;
   const value=$('onlineSearch').value.trim();
   if(!value||/^(https?:|[\w.-]*polyhaven\.)/i.test(value))filter();
   else searchTimer=setTimeout(filter,160);
  };
  $('onlineSearch').oninput=queueSearch;
  $('onlineSearch').addEventListener('compositionend',queueSearch);
  $('onlineForm').onsubmit=e=>{
   e.preventDefault();
   filter();
   if(link)choose(link);
   else if(matches.length===1)choose(matches[0]);
  };
  on('moreScenes',append);
  on('retryThumbs',()=>{
   $('networkNotice').hidden=true;
   each('#onlineResults .unavailable',b=>{
    b.classList.remove('unavailable');
    b.querySelector('img').src=thumbnail(b.dataset.slug);
   });
  });
  // Read only the clipboard event the user initiated. Never upload a local photo.
  document.addEventListener('paste',e=>{
   if(practice.active||document.querySelector('dialog[open]:not(#online)')||e.target.closest?.('input,textarea,[contenteditable]'))return;
   if(openLink(e.clipboardData?.getData('text/plain')?.trim())){e.preventDefault();return}
   const file=e.clipboardData?.files?.[0];
   if(file?.type.startsWith('image/')){e.preventDefault();if($('online').open)$('online').close();select('local',file)}
  });
 }
 return {register,choose,restore,restoreFavorite,refreshFavorites,refreshLanguage,entryScene,addToScenes,remember,load,init,available,open,openLink,search,asId,sourceName};
})();
