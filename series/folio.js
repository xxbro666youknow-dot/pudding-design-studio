'use strict';
(()=>{
if(!window.Designs||!window.PuddingStudio||window.designBookReady)return
const $=id=>document.getElementById(id),all=(q,r=document)=>Array.from(r.querySelectorAll(q))
const icons={
 heart:"M12 20.6 4 13C-2 7 6 0 12 6.8 18 0 26 7 20 13Z",
 share:"M12 15V3m-4.5 4.5L12 3l4.5 4.5M6 10H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-1",
 upRight:"M5 19 19 5M6 5h13v13",
 plus:"M4 12h16M12 4v16",minus:"M4 12h16",
 prev:"m15 5-7 7 7 7",next:"m9 5 7 7-7 7",back:"M20 12H4m7-7-7 7 7 7",arrow:"M4 12h16m-7-7 7 7-7 7",
 full:"M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",close:"M5 5l14 14M5 19 19 5",
 photo:"M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2zm-2 12 5-5 3 3 3-3 7 7M16 8v.2",
 cube:"M12 2 2.8 7v10l9.2 5 9.2-5V7L12 2Zm0 20V12L2.8 7M12 12l9.2-5M7.4 4.5l9.2 5",
 pen:"m4 15-1 6 6-1L21 8a1.5 1.5 0 0 0 0-2l-3-3a1.5 1.5 0 0 0-2 0ZM13 6l5 5",
 grid:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
 pair:"M3 5h7v14H3zM14 5h7v14h-7z",history:"M3 5v6h6m-6 0a9 9 0 1 1 1.4 6M12 7v5l3 2",
 copy:"M9 9h12v12H9zM15 6V3H3v12h3",pdf:"M6 3h8l5 5v13H5V3h1m8 0v6h5M8 13h8m-8 4h6",
 switch:"M4 8h16l-4-4m4 12H4l4 4",check:"M4 12l5 5L20 6",
 book:"M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14",
 sun:"M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
 link:"m10 14 4-4m-1 6-3 3a4.2 4.2 0 0 1-6-6l3-3m4-2 3-3a4.2 4.2 0 0 1 6 6l-3 3",
 reset:"M3 5v6h6M3 11a9 9 0 1 1 1.5 6",down:"m6 9 6 6 6-6",
 layers:"m2 8 10-5 10 5-10 5Zm1 4 9 5 9-5m-18 4 9 5 9-5"
}
const ic=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
all('[data-i]').forEach(el=>el.innerHTML=ic(el.dataset.i))
const {items,frames}=window.Designs,studio=window.PuddingStudio
const keys=Object.keys(items),sets={a:keys.filter(k=>k[0]==='a'),b:keys.filter(k=>k[0]==='b')},names={a:'十款探索',b:'五款深化'}
const colors={base:['原色',''],blue:['晴蓝','#569cf0'],pink:['莓红','#fb587a'],purple:['紫藤','#9670f2'],honey:['蜜黄','#ffbf43'],clay:['白模','#e5e9ef']}
const scenes={
 'b-phone':['桌边接线','右侧取线，手机平放。','先从侧面直拔，再让扁线顺着弧度转向。把手机往右移，可以观察桌面需要留出多少线。','desk'],
 'b-wall':['插墙充电','让余电朝外，插脚向后。','插脚从后短面朝墙翻开。出线口留在长侧，接手机时不必绕过机身。','wall'],
 'b-below':['下方邻插','同一面板，换两种插头。','示意面板上，38 mm 方形插头与机身相隔约 2.4 mm。换成 46 mm 的外壳会相碰，不能据此推断所有插座都能并用。','wall'],
 'a-phone':['桌边接线','线头从右边的短端拉出。','十款探索中的 01，把线头和橙色电量窗放在同一端。对照下一轮，可以看到出线口移向了长边。',''],
 'a-wall':['插墙充电','从长边翻出插脚。','旧款机身遮住了下方地孔的一部分。五款深化把插脚挪到后短端，并调低转轴位置。','']
}
const figLabel={hero:'整机',detail:'透色细节',use:'出线',side:'线仓',tip:'线头',back:'翻脚',closed:'收脚',port:'接口',top:'俯视',front:'正面',bottom:'底面',idle:'熄灯',lift:'取线',right:'右侧',left:'左侧',rear:'背面',sketch:'原稿'}
let state,seq=0,noticeTimer,modelReady=false,photos=[],photoIndex=0,shareLink='',sheetKind='',currentSource='',unloadFn=null
let favorite=new Set()
try{const saved=JSON.parse(localStorage.getItem('torras-series-v1')||'[]');if(Array.isArray(saved))favorite=new Set(saved.filter(k=>keys.includes(k)))}catch{}
const num=i=>('0'+i).slice(-2),clamp=(x,m,n)=>Math.min(n,Math.max(m,x)),attr=b=>b?'true':'false'
const src=(key,shot='hero')=>'series/media/'+key[0]+'/'+key.slice(1)+'/'+shot+'.webp'
const sceneSrc=k=>'series/media/'+k.replace('-','/')+'.webp'
const viewPath=(k,s='hero')=>'#view/'+k+(s==='hero'?'':'/'+s)
const pairPath=(a,b,s='hero')=>'#compare/'+a+'/'+b+(s==='hero'?'':'/'+s)
const ref=(x)=>'atlas.html#'+x.origin
const bookTitle=(x)=>names[x.set]+' '+x.no+' · '+x.name
const byKey=k=>Object.prototype.hasOwnProperty.call(items,k)?items[k]:null
const tile=(x,f)=>{const shots=frames[x.set],j=shots.findIndex(a=>a[0]===f),rows=Math.ceil(shots.length/4);return '<span class="tile" aria-hidden="true" style="background-image:url(series/preview/'+x.key+'.webp);background-size:400% '+rows*100+'%;background-position:'+(j%4)*100/3+'% '+Math.floor(j/4)*100/(rows-1)+'%"></span>'}
const isShot=(x,s)=>frames[x.set].some(v=>v[0]===s)
function knownFrame(x,v){return ['sketch','model'].includes(v)||isShot(x,v)?v:'hero'}
function parse(){
 const [page,k,v,h]=location.hash.substring(1,380).split('/')
 let x=byKey(k)||items.b01
 if(page==='scene'&&Object.prototype.hasOwnProperty.call(scenes,k)){
  x=items[k[0]+'01']
  return {page,scene:k,x,mode:v==='model'&&scenes[k][3]?'model':'hero',pose:h||''}
 }
 if(page==='compare'&&byKey(k)&&byKey(v)&&k!==v){
  const y=items[v]
  return {page,x,y,mode:(isShot(x,h)&&isShot(y,h))||h==='sketch'?h:'hero'}
 }
 return {page:'view',x,mode:knownFrame(x,v),pose:h||''}
}
function jump(url,replace=false,scroll=false){
 if(!url)return
 if(url[0]!=='#'){location.href=url;return}
 if(location.hash!==url)history[replace?'replaceState':'pushState'](null,'',url)
 show(scroll)
}
function toast(msg){
 clearTimeout(noticeTimer);$('toast').textContent=msg;$('toast').hidden=false
 noticeTimer=setTimeout(()=>$('toast').hidden=true,2350)
}
function savedState(){
 const len=favorite.size,el=$('savedCount');el.hidden=!len;el.textContent=len
 all('[data-like]').forEach(bt=>{const b=favorite.has(bt.dataset.like);bt.setAttribute('aria-pressed',attr(b));bt.setAttribute('aria-label',b?'移出收藏':'收藏这款');bt.title=b?'移出收藏':'收藏这款'})
}
function like(key){
 if(favorite.has(key))favorite.delete(key);else favorite.add(key)
 let ok=true;try{localStorage.setItem('torras-series-v1',JSON.stringify([...favorite]))}catch{ok=false}
 savedState()
 if(sheetKind==='saved'&&$('sheet').open)listings('saved')
 toast(!ok?'仅本次浏览保留':favorite.has(key)?'已收藏到这台设备':'已移出收藏')
}
function picBat(x,mode){
 const arr=frames[x.set]
 if(mode==='sketch')return {url:src(x.key,'sketch'),name:x.origin+' · '+x.title,desc:x.change,key:x.key}
 return {url:src(x.key,mode),name:x.name+' · '+arr.find(f=>f[0]===mode)[1],desc:mode==='detail'?x.detail:arr.find(f=>f[0]===mode)[2],key:x.key}
}
function roomPic(k){return{url:sceneSrc(k),name:names[k[0]]+' · '+scenes[k][0],desc:scenes[k][2],key:k}}
function slideAt(delta){
 const {x,mode,page,scene}=state
 if(page==='scene'){
  const a=Object.keys(scenes);jump('#scene/'+a[(a.indexOf(scene)+delta+a.length)%a.length],true);return
 }
 if(page==='compare'){const f=common(state);jump(pairPath(x.key,state.y.key,f[(f.indexOf(mode)+delta+f.length)%f.length]),true);return}
 const arr=frames[x.set],idx=arr.findIndex(a=>a[0]===mode)
 if(idx>=0)jump(viewPath(x.key,arr[(idx+delta+arr.length)%arr.length][0]),true)
 else other(delta)
}
function other(delta){
 let {x,mode}=state,a=sets[x.set];let next=a[(a.indexOf(x.key)+delta+a.length)%a.length]
 jump(viewPath(next,mode),true)
}
function modeBar(){
 const {x,mode,page,scene}=state
 let a=page==='scene'?[['hero','场景图','photo'],...scenes[scene][3]?[['model','互动 3D','cube']]:[]]:[['hero','渲染','photo'],['model','转动 3D','cube'],['sketch','草图','pen']]
 $('modes').innerHTML=a.map(([k,t,i])=>'<button data-mode="'+k+'" aria-pressed="'+attr(k===mode||k==='hero'&&isShot(x,mode))+'">'+ic(i)+t+'</button>').join('')
 $('modes').hidden=a.length<2
}
function chip(n,caption=''){return '<span class="overline"><b>'+n+'</b>'+(caption?'<em></em>'+caption:'')+'</span>'}
function identity(x){
 const b=x.set==='b'
 return '<div class="eyeline">'+chip((b?'B':'A')+' / '+x.no,x.tag)+'<div class="minor"><button class="compactPick" data-do="grid">'+ic('grid')+'全部 15 款</button><button class="smallbtn love" data-like="'+x.key+'">'+ic('heart')+'</button></div></div><h1>'+x.name+'<small>三合一随身充</small></h1>'
}
function actions(x){
 const y=x.prior||x.next||x.match
 return '<div class="actions"><button class="primary" data-go="'+pairPath(x.key,y)+'">'+ic('pair')+(x.prior?'和上一轮对比':x.next?'和新一轮对比':'两款对比')+'</button><button data-do="selectPair" class="secondary">'+ic('grid')+'任选两款</button></div>'
}
function facts(x){
 return '<dl class="facts"><div><dt>收起尺寸</dt><dd class="digits">'+x.dims+' <small>mm</small></dd></div><div><dt>色彩材质</dt><dd><span class="spot" style="--sw:#'+x.hex+'"></span>'+x.finish+'</dd></div></dl>'
}
function renderInfo(x,mode){
 const now=frames[x.set].find(t=>t[0]===mode),shots=frames[x.set],first=mode==='hero'
 let quick=['hero','detail','use','back']
 if(!quick.includes(mode))quick.splice(1,0,mode);else quick.push('side')
 const alt=first?x.intro:mode==='detail'?x.cmf:now[2]
 return identity(x)+'<p class="deck">'+alt+'</p>'+facts(x)+
 '<div class="angles"><div class="fieldHead"><h3>'+(first?'切换视角':now[1])+'</h3><button class="textlink" data-do="views">全部 '+shots.length+' 张 '+ic('upRight')+'</button></div><div class="quick">'+quick.map(k=>'<button data-shot="'+k+'" aria-pressed="'+attr(mode===k)+'">'+tile(x,k)+'<span>'+figLabel[k]+'</span></button>').join('')+'</div></div>'+actions(x)
}
function sequence(x){
 const a=x.prior?items[x.prior]:x,b=x.prior?x:items[x.next]
 return '<div class="flow"><a href="'+ref(a)+'"><img loading="lazy" alt="" src="s/'+x.origin+'.webp"><span>草图 '+x.origin+'</span></a>'+ic('arrow')+'<a href="'+viewPath(a.key)+'"><img loading="lazy" alt="" src="'+src(a.key,'hero-sm')+'"><span>探索 '+a.no+' · '+a.name+'</span></a>'+(b?ic('arrow')+'<a href="'+viewPath(b.key)+'"><img loading="lazy" src="'+src(b.key,'hero-sm')+'" alt=""><span>深化 '+b.no+' · '+b.name+'</span></a>':'')+'</div>'
}
function sketchInfo(x){
 return identity(x)+'<p class="deck">'+x.change+'</p><div class="origin"><div class="fieldHead"><h3>从草图到成形</h3><span>第 '+x.round+' 轮　/　'+x.origin+'</span></div>'+sequence(x)+'</div><div class="actions"><a href="'+ref(x)+'" class="primary">打开原稿 3D'+ic('upRight')+'</a><button class="secondary" data-do="evolution">对照成图'+ic('pair')+'</button></div>'
}
function swatches(x){
 return '<div class="colorRow"><div class="fieldHead"><h3>试色</h3><span id="toneName">原色</span></div><div class="swatches">'+Object.entries(colors).map(([key,[name,hue]])=>'<button title="'+name+'" aria-label="'+name+'" aria-pressed="'+attr(key==='base')+'" data-paint="'+key+'" style="--s:'+(hue||'#'+x.hex)+'"></button>').join('')+'</div></div>'
}
function modelInfo(x){
 const b=x.set==='b'
 return identity(x)+'<p class="deck small">拖动旋转，双指或滚轮缩放。点线头和插脚也能试用。</p>'+
 '<div class="modelControls"><div class="switchLine"><h3>伸缩线</h3><div class="pills">'+(b?[['0','收起'],['1','先拔出'],['2','转向']]:[['0','收起'],['2','拉出']]).map(([k,s])=>'<button data-wire="'+k+'" aria-pressed="'+attr(+k===0)+'">'+s+'</button>').join('')+'</div></div>'+
 '<div class="switchLine"><h3>插脚</h3>'+(b?'<label class="slider"><input id="degrees" aria-label="折叠插脚的角度" type="range" min="0" max="90" value="0"><output id="deg">0°</output></label>':'')+'<button class="little" data-operated="feet" aria-pressed="false">展开</button></div>'+
 '<div class="switchLine"><h3>看位置</h3><div class="pills"><button data-command="read">转角</button><button data-command="right">右侧</button><button data-command="left">左侧</button><button data-command="rear">后侧</button></div></div>'+
 swatches(x)+'<div class="actions"><button data-operated="light" aria-pressed="true" class="secondary">'+ic('sun')+'<span id="lightText">熄灯</span></button><button class="secondary" data-command="rest">'+ic('reset')+'全部复位</button></div></div>'
}
function roomInfo(scene,in3){
 const [name,line,copy,room]=scenes[scene],other=scene[0]==='b'?'a':'b'
 let h=chip((scene[0]==='b'?'B':'A')+' / 01',names[scene[0]]+' · '+state.x.name)+'<h1>'+name+'</h1><p class="deck">'+line+'</p><p class="roomCopy">'+copy+'</p>'
 if(in3){
  h+='<div class="modelControls roomControls">'+(room==='desk'?'<div class="fieldHead"><h3>把手机向右移</h3><output id="slideLen">0 cm</output></div><input type="range" id="slidePhone" aria-label="手机向右移动距离" min="0" max="250" step="5" value="0"><p class="muted" id="cordLen"></p>':'<div class="fieldHead"><h3>试放下方插头</h3></div><div class="pills">'+[0,38,46].map(sz=>'<button data-neighbor="'+sz+'">'+(sz?sz+' mm':'不放')+'</button>').join('')+'</div><p class="muted" id="gapNote"></p>')+'<button class="secondary" data-command="home">'+ic('reset')+'回到初始视角</button></div>'
 }else{
  if(room)h+='<button class="primary explore" data-mode="model">'+ic('cube')+(room==='desk'?'拖动手机看线长':'试放下方插头')+'</button>'
  h+='<div class="roomNav"><a href="#view/'+scene[0]+'01">查看这款设计'+ic('arrow')+'</a><a href="#scene/'+other+(scene.endsWith('phone')?'-phone':'-wall')+'">'+(other==='a'?'回看上一轮':'看新版布局')+ic('arrow')+'</a></div>'
 }
 return h
}
function buildRail(){
 const {x,mode,scene,page}=state,isRoom=page==='scene',a=isRoom?Object.keys(scenes):sets[x.set]
 $('railHeading').textContent=isRoom?'使用场景':names[x.set]
 $('railTools').innerHTML=isRoom?'<a class="textlink" href="#view/b01">回到五款 '+ic('arrow')+'</a>':'<button class="textlink" data-do="grid">'+ic('grid')+'全部 15 款</button>'+(x.set==='a'?'<button class="disc" data-rstep="-1" aria-label="向前翻款">'+ic('prev')+'</button><button class="disc" data-rstep="1" aria-label="向后翻款">'+ic('next')+'</button>':'')
 const list=$('rail'),group=isRoom?'scene':x.set
 if(list.dataset.set!==group){
  list.dataset.set=group
  list.innerHTML=a.map(k=>{
   const p=isRoom?sceneSrc(k):src(k,'hero-sm')
   const name=isRoom?scenes[k][0]:items[k].name
   return '<button class="choice" data-choose="'+k+'"><span class="block"><img alt="" loading="'+(isRoom?'lazy':'eager')+'" draggable="false" src="'+p+'"></span><span class="rname"><em>'+(isRoom?(k[0]==='b'?'深化':'探索'):items[k].no)+'</em>'+name+'</span></button>'}).join('')
 }
 const active=isRoom?scene:x.key
 for(const bt of all('.choice',list))bt.setAttribute('aria-pressed',attr(bt.dataset.choose===active))
 requestAnimationFrame(()=>{const el=list.querySelector('[aria-pressed="true"]');if(!el)return
  const a=el.getBoundingClientRect(),box=list.getBoundingClientRect()
  if(a.left<box.left-1||a.right>box.right+1)list.scrollLeft+=a.left-box.left-(box.width-a.width)/2
 })
}
function chapter(){
 const {x,page}=state
 $('chapter').innerHTML='<div class="extras"><a href="#boards" data-boards><span>'+ic('layers')+'草图到成品 <b>总览与演变</b></span>'+ic('upRight')+'</a><a href="series/five.pdf" target="_blank" rel="noopener"><span>'+ic('pdf')+'五款手机图册 <b>43 页</b></span>'+ic('upRight')+'</a><a href="atlas.html"><span>'+ic('book')+'五轮草图与 3D <b>612 款</b></span>'+ic('upRight')+'</a></div>'
}
function common(st){
 return [...frames[st.x.set].map(f=>f[0]).filter(k=>isShot(st.y,k)),'sketch']
}
function compare(st){
 const {x,y,mode:m}=st,angles=common(st),link=(u,v)=>pairPath(u,v,m)
 const column=(a,i)=>{
  const ph=picBat(a,m)
  return '<article class="column"><div class="columnHead"><button data-do="pair'+i+'"><b>'+a.name+'</b>'+ic('down')+'</button><div class="row">'+chip(a.set.toUpperCase()+a.no,names[a.set])+'<button class="smallbtn love" data-like="'+a.key+'">'+ic('heart')+'</button></div></div>'+
  '<button class="comparePic'+(m==='sketch'?' white':'')+'" aria-label="放大'+ph.name+'" data-pic="'+i+'"><img src="'+ph.url+'" alt="'+ph.name+'"><span class="disc">'+ic('full')+'</span></button>'+
  '<div class="under"><div class="smalltitle">'+a.dims+' mm</div><a href="'+viewPath(a.key,'model')+'">'+ic('cube')+'转动 3D</a></div><p>'+(m==='detail'?a.cmf:m==='sketch'?a.change:a.intro)+'</p><a class="textlink" href="'+viewPath(a.key,m)+'">查看'+a.name+ic('arrow')+'</a></article>'
 }
 const same=x.origin===y.origin
 $('comparison').innerHTML='<div class="compareNav"><a class="textlink" href="'+viewPath(x.key)+'">'+ic('back')+'返回设计</a><div><button class="secondary" data-go="'+link(y.key,x.key)+'">'+ic('switch')+'换边</button><button class="primary" data-do="selectPair">重新选款</button></div></div>'+
 '<div class="compareHeading"><h1>'+(same?'同一张草图，两次深化':'两款对照')+'</h1>'+(same?'<a class="textlink" href="'+ref(x)+'">原稿 '+x.origin+ic('upRight')+'</a>':'<span>选择视角，两边一起切换</span>')+'</div>'+
 '<div class="angleBar">'+angles.map(k=>'<button class="tag" data-cam="'+k+'" aria-pressed="'+attr(m===k)+'">'+figLabel[k]+'</button>').join('')+'</div>'+
 '<div class="comparisonGrid">'+column(x,0)+column(y,1)+'</div>'+
 (same?'<div class="insight"><span>这一轮的变化</span><p>'+(x.set==='b'?x.change:y.change)+'</p></div>':'')+
 '<div class="twins"><h3>从同一张草图出发</h3><div class="originPicks">'+sets.b.map(k=>{const u=items[k],z=items[u.prior];return '<a href="'+pairPath(k,u.prior,isShot(z,m)?m:'hero')+'"'+(same&&u.origin===x.origin?' aria-current="true"':'')+'><img alt="" loading="lazy" src="s/'+u.origin+'.webp"><span>'+u.origin+'<b>'+z.name+' → '+u.name+'</b></span></a>'}).join('')+'</div></div>'
 requestAnimationFrame(()=>{let t=$('comparison').querySelector('.angleBar [aria-pressed=true]');if(t&&t.parentNode.scrollWidth>t.parentNode.clientWidth)t.parentNode.scrollLeft=t.offsetLeft-t.parentNode.clientWidth/2+t.offsetWidth/2})
}
function status(text,kind='working'){
 const e=$('status')
 e.hidden=!text;e.dataset.kind=kind
 if(!text){e.replaceChildren();return}
 e.innerHTML=(kind==='working'?'<i class="loading"></i>':'')+'<span></span>'+(kind==='error'?'<div><button data-do="retry" class="primary">重新加载</button><button class="secondary" data-mode="hero">看渲染图</button></div>':'')
 e.querySelector('span').textContent=text
}
// Retry a failed gallery thumbnail or comparison once. Never change the address a visitor shares.
const repaired=new WeakMap()
document.addEventListener('error',e=>{
 const img=e.target
 if(!(img instanceof HTMLImageElement)||img.id==='picture')return
 const url=img.getAttribute('src')
 if(!url||!url.startsWith('series/'))return
 if(repaired.get(img)===url){img.style.opacity='';return}
 repaired.set(img,url)
 img.style.opacity='0'
 const restore=()=>{img.style.opacity='';img.removeEventListener('load',restore)}
 img.addEventListener('load',restore)
 setTimeout(()=>{if(img.isConnected&&img.getAttribute('src')===url&&!img.naturalWidth)img.src=url},750)
},true)
function display(url,label,token){
 const img=$('picture')
 let tried=false
 $('imagePane').hidden=false;img.alt=label
 $('imagePane').classList.add('changing')
 const timer=setTimeout(()=>{if(token===seq)status('正在加载图片')},750)
 img.onload=()=>{clearTimeout(timer);if(token!==seq)return;status('');$('imagePane').classList.remove('changing')}
 img.onerror=()=>{
  clearTimeout(timer)
  if(token!==seq)return
  if(tried){status('这张图没有加载完。请检查网络后重试。','error');return}
  tried=true
  status('正在重新加载图片')
  setTimeout(()=>{if(token===seq)img.src=url},650)
 }
 img.src=url
 if(img.complete&&img.naturalWidth)img.onload()
}
function syncControls(){
 if(state.mode!=='model'||!modelReady)return
 const v=studio.peek(),p=$('details')
 all('[data-wire]',p).forEach(b=>b.setAttribute('aria-pressed',attr(Number(b.dataset.wire)===v.out)))
 all('[data-paint]',p).forEach(b=>b.setAttribute('aria-pressed',attr(b.dataset.paint===v.c)))
 if($('toneName'))$('toneName').textContent=colors[v.c][0]
 const ft=p.querySelector('[data-operated="feet"]')
 if(ft){
  ft.setAttribute('aria-pressed',attr(v.foot>0));ft.textContent=v.foot?'收起':'展开'
  if($('degrees')){$('degrees').value=v.foot;$('deg').textContent=v.foot+'°'}
  $('lightText').textContent=v.lit&&v.c!=='clay'?'熄灯':'亮灯'
  $('lightText').closest('button').setAttribute('aria-pressed',attr(v.lit&&v.c!=='clay'))
 }
 if($('slidePhone')){
  $('slidePhone').value=v.slide;$('slideLen').textContent=(v.slide/10)+' cm'
  $('cordLen').textContent='示意线长约 '+((153.93+v.slide)/10).toFixed(1)+' cm，含导口内段。实际可拉长度待验证。'
 }
 if($('gapNote')){
  all('[data-neighbor]',p).forEach(b=>b.setAttribute('aria-pressed',attr(Number(b.dataset.neighbor)===v.neighbor)))
  $('gapNote').textContent=v.neighbor===46?'外壳相碰，示意重叠约 1.6 mm。':v.neighbor===38?'两件外壳之间还剩约 2.4 mm。':'可见下方三孔。点选尺寸，试放插头。'
 }
}
function command(k,v){
 if(!modelReady)return
 studio.apply(k,v);syncControls()
}
function operate(k){
 if(!modelReady||state.scene)return
 const v=studio.peek()
 if(k==='wire')command(k,v.out===2?0:state.x.set==='b'?v.out+1:2)
 if(k==='feet') command(k,v.foot?0:90)
 if(k==='light'){if(v.c==='clay'){command('color','base');if(!v.lit)command('light')}else command(k)}
}
function poseString(){
 const v=studio.peek()
 return [v.c,v.out,v.foot,+v.lit,Math.round((v.a%360)*10),Math.round(v.e*10),Math.round(v.scale*100),v.slide,v.neighbor].join('.')
}
function restore(txt){
 if(!/^(base|clay|purple|blue|pink|honey)(\.-?\d{1,5}){8}$/.test(txt))return
 const [color,...arr]=txt.split('.'),[out,foot,light,a,e,mag,s,n]=arr.map(Number)
 if(state.scene){
  if(scenes[state.scene][3]==='desk')studio.apply('slide',clamp(s,0,250))
  else if([0,38,46].includes(n))studio.apply('neighbor',n)
 }else{
  studio.apply('wire',clamp(out,0,2));studio.apply('feet',clamp(foot,0,90))
  if(!!light!==studio.peek().lit)studio.apply('light')
  studio.apply('color',color)
 }
 studio.apply('orbit',[a/10,e/10,mag/100])
}
function modelStart(t){
 const {x,scene,pose}=state
 $('model').hidden=false
 $('imagePane').hidden=true
 $('zoom').hidden=true
 const controls=$('details').querySelector('.modelControls')
 controls.inert=true;controls.classList.add('pending')
 const failed=s=>{
  if(t!==seq)return
  modelReady=false;$('model').hidden=true;$('zoom').hidden=true
  $('imagePane').hidden=false;$('imagePane').classList.remove('changing');$('picture').src=scene?sceneSrc(scene):src(x.key)
  $('picture').alt=x.name+' · 参考渲染图'
  status(s,'error')
 }
 status('正在载入 '+x.name)
 studio.start($('model'),x,async()=>{
  if(t!==seq)return
  try{
   if(scene){
    status('正在布置场景')
    await studio.experiment(scenes[scene][3])
    if(t!==seq)return
    if(scene==='b-wall')studio.apply('neighbor',0)
   }
   if(pose)restore(pose)
   modelReady=true;syncControls()
   $('zoom').hidden=false
   controls.inert=false;controls.classList.remove('pending')
   status('')
  }catch(e){if(t===seq)failed('场景没有载完。请重试或先看场景图。')}
 },failed,pct=>{
   if(t!==seq)return
   const el=$('status').querySelector('span')
   if(el)el.textContent=pct<0?'网络较慢，正在重试':pct<99?'载入三维　'+pct+'%':'准备画面'
 })
}
function screenSize(on){
 $('stage').classList.toggle('fullModel',on)
 document.body.classList.toggle('locked',on)
 $('minimize').hidden=!on;$('expand').hidden=on
 if(on){$('model').focus({preventScroll:true})}
}
function show(scroll=false){
 if(openOld())return
 if($('sheet').open)$('sheet').close()
 if($('lightbox').open)$('lightbox').close()
 const artwork=$('picture')
 artwork.onload=artwork.onerror=null
 const prev=state,st=state=parse(),{x,mode,page,scene}=st,t=++seq
 if(prev&&prev.mode==='model'){studio.sleep();screenSize(false)}
 modelReady=false
 const pair=page==='compare',room=page==='scene',model=mode==='model'
 document.title=(room?scenes[scene][0]:pair?x.name+' × '+st.y.name:bookTitle(x))+' ｜ 小布丁 · TORRAS'
 all('.mainnav [data-book]').forEach(b=>{b.removeAttribute('aria-current');if(!pair&&b.dataset.book===(room?'room':x.set))b.setAttribute('aria-current','page')})
 for(const k of ['a','b']){
  const el=document.querySelector('[data-book="'+k+'"]')
  if(!pair&&x.set===k&&!room)el.href=viewPath(x.key)
 }
 $('product').hidden=pair;$('comparison').hidden=!pair
 if(pair){compare(st);savedState();if(scroll)window.scrollTo(0,0);return}
 $('comparison').replaceChildren()
 $('product').dataset.mode=model?'model':mode==='sketch'?'sketch':room?'scene':'render'
 const preview=model?(room?sceneSrc(scene):src(x.key,'hero-sm')):mode==='hero'?src(x.key,'hero-sm'):''
 $('stage').style.setProperty('--waiting',preview?'url("'+new URL(preview,document.baseURI).href+'")':'none')
 $('stage').className='stage'+(mode==='sketch'?' paper':'')+(model?' modelStage':'')
 status('');modeBar()
 $('model').hidden=true
 $('zoom').hidden=true
 $('stepper').hidden=model||mode==='sketch'
 $('expand').hidden=false
 $('expand').title=model?'放大三维':'放大图片';$('expand').setAttribute('aria-label',$('expand').title)
 $('details').innerHTML=room?roomInfo(scene,model):model?modelInfo(x):mode==='sketch'?sketchInfo(x):renderInfo(x,mode)
 if(!model){
  let index=room?Object.keys(scenes).indexOf(scene):frames[x.set].findIndex(v=>v[0]===mode)
  if(mode!=='sketch'){
   const len=room?5:frames[x.set].length
   $('counter').innerHTML='<b>'+num(index+1)+'</b> / '+num(len)+' '+ic('grid')
   $('counter').setAttribute('aria-label',room?'全部场景':'全部 '+len+' 张渲染图')
  }
  const pic=room?roomPic(scene):picBat(x,mode)
  display(pic.url,pic.name,t)
 }else modelStart(t)
 buildRail();chapter();savedState()
 if(location.hash==='#boards')boards()
 if(scroll||prev?.page==='compare')window.scrollTo({top:0,behavior:'instant'})
}
function sheet(title,html,kind){
 sheetKind=kind
 $('sheet').dataset.kind=kind;$('sheetTitle').textContent=title;$('sheetBody').innerHTML=html
 if(!$('sheet').open)$('sheet').showModal()
 $('sheetBody').scrollTop=0
}
function shotPicker(){
 const {x,scene,mode}=state
 if(scene){
  sheet('使用场景','<div class="allShots scenes">'+Object.keys(scenes).map(k=>'<button data-go="#scene/'+k+'"><img src="'+sceneSrc(k)+'" alt=""><span>'+names[k[0]]+' · '+scenes[k][0]+'</span></button>').join('')+'</div>','views')
  return
 }
 sheet(x.name+'　/　全部视角','<div class="allShots">'+frames[x.set].map(([s,n],i)=>'<button data-shot="'+s+'" aria-pressed="'+attr(mode===s)+'">'+tile(x,s)+'<span><em>'+num(i+1)+'</em>'+n+'</span></button>').join('')+'</div>','views')
}
let selection=[]
function listings(kind,start){
 if(kind==='selectPair'&&start)selection=[start]
 const compare=kind==='selectPair',chooseSide=kind==='pair0'||kind==='pair1',saved=kind==='saved'
 const opp=kind==='pair0'?state.y?.key:state.x.key
 let html=''
 if(compare)html+='<div class="howMany"><span id="selectText">选两款，看相同部位</span><button id="confirmPair" class="primary" disabled>并排对照</button></div>'
 if(saved&&!favorite.size)html='<div class="empty">'+ic('heart')+'<h3>还没有收藏</h3><p>点款名旁的心形，喜欢的设计会留在这台设备上。</p><button data-do="grid" class="secondary">看全部款式</button></div>'
 for(const set of ['b','a']){
  const list=sets[set].filter(k=>!saved||favorite.has(k));if(!list.length)continue
  html+='<h3 class="groupTitle">'+names[set]+'</h3><div class="allPicks">'+list.map(k=>{
   const item=items[k],disabled=chooseSide&&k===opp
   return '<div class="item"><button data-pick="'+k+'" '+(disabled?'disabled':'')+'><span class="block"><img src="'+src(k,'hero-sm')+'" alt=""><b></b></span><span class="rname"><em>'+item.no+'</em>'+item.name+'</span></button>'+(saved?'<button data-like="'+k+'" class="smallbtn love">'+ic('heart')+'</button>':'')+'</div>'
  }).join('')+'</div>'
 }
 sheet(saved?'我的收藏':compare?'任选两款':chooseSide?'更换方案':'全部 15 款',html,kind)
 if(compare)selectedList()
 savedState()
}
function selectedList(){
 const okay=selection.length===2
 $('confirmPair').disabled=!okay
 $('selectText').textContent=okay?selection.map(k=>items[k].name).join('  ×  '):selection.length?'已选 '+items[selection[0]].name+'，再选一款':'选两款，看相同部位'
 all('[data-pick]').forEach(e=>{const idx=selection.indexOf(e.dataset.pick);e.setAttribute('aria-pressed',attr(idx>=0));e.querySelector('b').textContent=idx<0?'':idx+1})
}
function pick(k){
 if(sheetKind==='selectPair'){
  if(selection.includes(k))selection=selection.filter(a=>a!==k)
  else{if(selection.length===2)selection.pop();selection.push(k)}
  selectedList()
 }else if(sheetKind==='pair0'||sheetKind==='pair1'){
  const x=sheetKind==='pair0'?k:state.x.key,y=sheetKind==='pair1'?k:state.y.key
  jump(pairPath(x,y,common({x:items[x],y:items[y]}).includes(state.mode)?state.mode:'hero'),true)
 }else jump(viewPath(k),false,true)
}
function boards(){
 const sequence=[
 {name:'从原稿到两轮造型',desc:'同一行来自同一张原稿，按草图、探索、深化排列。',url:'series/evolution.jpg'},
 {name:'五款深化',desc:'透色角面向使用者，伸缩线移到右长面。',url:'series/lineup.jpg'},
 {name:'十款探索',desc:'从五轮草图里挑出的十种外形。',url:'series/ten.jpg'},
 {name:'设计起点',desc:'最初的蓝笔手稿。',url:'O01.webp'}
 ]
 openPhotos(sequence,0)
}
let scale=1,dx=0,dy=0,pointer=new Map(),startDist=0,move=null
function applyPan(){
 const img=$('zoomed'),r=$('pan').getBoundingClientRect()
 const limX=Math.max(0,(img.clientWidth*scale-r.width)/2),limY=Math.max(0,(img.clientHeight*scale-r.height)/2)
 dx=clamp(dx,-limX,limX);dy=clamp(dy,-limY,limY)
 img.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')'
 $('pan').classList.toggle('moving',scale>1)
}
function zoomTo(n){scale=clamp(n,1,6);applyPan()}
function showPhoto(){
 const p=photos[photoIndex];dx=dy=0;scale=1;pointer.clear();move=null
 const el=$('zoomed')
 el.alt=p.name;el.onload=applyPan;el.src=p.url;applyPan()
 $('photoTitle').textContent=p.name
 $('rawImage').href=p.url;$('photoLabel').textContent=(photos.length>1?num(photoIndex+1)+' / '+num(photos.length)+'　':'')+p.desc
 all('[data-photo]').forEach(el=>el.hidden=photos.length<2)
}
function openPhotos(arr,i){
 photos=arr;photoIndex=i;$('lightbox').showModal();showPhoto()
}
function turnPhoto(d){photoIndex=(photoIndex+d+photos.length)%photos.length;showPhoto()}
function enlarge(){
 const {x,mode,scene}=state
 if(mode==='model'&&modelReady){screenSize(true);return}
 if(scene)return openPhotos(Object.keys(scenes).map(roomPic),Object.keys(scenes).indexOf(scene))
 if(mode==='sketch')return openPhotos([picBat(x,'sketch'),picBat(x,'hero')],0)
 openPhotos(frames[x.set].map(([k])=>picBat(x,k)),Math.max(0,frames[x.set].findIndex(([k])=>mode===k)))
}
let touchStart,ignore=false
$('imagePane').addEventListener('touchstart',e=>{const t=e.touches[0];touchStart=e.touches.length===1?[t.clientX,t.clientY]:null},{passive:true})
$('imagePane').addEventListener('touchend',e=>{
 if(!touchStart||e.touches.length)return
 const t=e.changedTouches[0],x=t.clientX-touchStart[0],y=t.clientY-touchStart[1]
 if(Math.abs(x)>38&&Math.abs(x)>1.45*Math.abs(y)){ignore=true;slideAt(x<0?1:-1);setTimeout(()=>ignore=false,300)}
 touchStart=null
},{passive:true})
const pan=$('pan')
pan.addEventListener('wheel',e=>{e.preventDefault();zoomTo(scale*Math.exp(-e.deltaY*.0016))},{passive:false})
pan.addEventListener('dblclick',()=>zoomTo(scale>1?1:2))
function distance(){let u=[...pointer.values()];return u.length<2?0:Math.hypot(u[0][0]-u[1][0],u[0][1]-u[1][1])}
pan.addEventListener('pointerdown',e=>{
 pan.setPointerCapture(e.pointerId)
 pointer.set(e.pointerId,[e.clientX,e.clientY]);startDist=distance();move=pointer.size===1&&scale===1?[e.clientX,e.clientY]:null
})
pan.addEventListener('pointermove',e=>{
 if(!pointer.has(e.pointerId))return
 const [x,y]=pointer.get(e.pointerId)
 pointer.set(e.pointerId,[e.clientX,e.clientY])
 if(pointer.size>1){const now=distance();if(startDist>3)zoomTo(scale*now/startDist);startDist=now}
 else{dx+=e.clientX-x;dy+=e.clientY-y;applyPan()}
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])pan.addEventListener(type,e=>{
 if(!pointer.delete(e.pointerId))return
 if(!pointer.size&&type==='pointerup'&&move&&Math.abs(e.clientX-move[0])>48&&Math.abs(e.clientY-move[1])<55)turnPhoto(e.clientX<move[0]?1:-1)
 move=null
})
let qrReady
async function share(){
 const {x,y,mode,page,scene}=state
 const url=new URL(location.href)
 url.search=''
 url.hash=(page==='compare'?pairPath(x.key,y.key,mode):page==='scene'?'#scene/'+scene+(mode==='model'?'/model':''):viewPath(x.key,mode))+(mode==='model'&&modelReady?'/'+poseString():'')
 shareLink=url.href
 sheet('分享当前画面','<div class="shareBody"><div id="qr"></div><h3></h3><p>扫码打开，或复制链接发给朋友。</p><div class="copyRow"><input id="shareLink" readonly aria-label="当前链接"><button class="primary" id="copy">'+ic('copy')+'复制链接</button></div>'+(navigator.share?'<button class="textlink" id="sendShare">'+ic('share')+'系统分享</button>':'')+'</div>','share')
 $('sheetBody').querySelector('h3').textContent=document.title.split(' ｜ ')[0]
 $('shareLink').value=shareLink
 try{
  if(!qrReady)qrReady=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='series/qr.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})
  await qrReady
  if(!$('qr'))return
  const qr=window.qrcode(0,'M');qr.addData(shareLink);qr.make()
  $('qr').innerHTML=qr.createSvgTag(6,24)
 }catch{qrReady=null;if($('qr')){$('qr').hidden=true;$('sheetBody').querySelector('p').textContent='复制链接，打开同一画面。'}}
}
async function copyLink(){
 try{await navigator.clipboard.writeText(shareLink)}
 catch{
  $('shareLink').focus();$('shareLink').select()
  if(!document.execCommand('copy')){$('copy').textContent='长按复制';return}
 }
 $('copy').innerHTML=ic('check')+'已复制'
}
function modeLink(m){return state.page==='scene'?'#scene/'+state.scene+(m==='model'?'/model':''):viewPath(state.x.key,m)}
function nextChoice(k){
 if(state.page==='scene')jump('#scene/'+k,true,true)
 else jump(viewPath(k,knownFrame(items[k],state.mode)),true,window.scrollY>105)
}
function setUsingKey(key){
 if(key==='evolution')return openPhotos([picBat(state.x,'sketch'),picBat(state.x,'hero')],0)
 if(key==='retry')return show()
 if(key==='views')return shotPicker()
 if(key==='selectPair')return listings(key,state.x.key)
 listings(key)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('button,a')
 if(!el||el.disabled)return
 const d=el.dataset,id=el.id,{x,scene,mode}=state
 if(el.tagName==='A'){
  const h=el.getAttribute('href')
  if(el.hasAttribute('data-boards')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();boards();return}
  if(h?.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();jump(h,false,true)}
  return
 }
 if(d.go)return jump(d.go,false,true)
 if(d.do)return setUsingKey(d.do)
 if(d.mode)return jump(modeLink(d.mode),true)
 if(d.choose)return nextChoice(d.choose)
 if(d.like)return like(d.like)
 if(d.close)return $(d.close).close()
 if(d.shot)return jump(viewPath(x.key,d.shot),true)
 if(d.pick)return pick(d.pick)
 if(d.step)return slideAt(+d.step)
 if(d.cam)return jump(pairPath(x.key,state.y.key,d.cam),true)
 if(d.rstep)return $('rail').scrollBy({left:Number(d.rstep)*$('rail').clientWidth*.92,behavior:'smooth'})
 if(d.command)return command(d.command)
 if(d.operated)return operate(d.operated)
 if(d.wire)return command('wire',+d.wire)
 if(d.neighbor)return command('neighbor',+d.neighbor)
 if(d.paint)return command('color',d.paint)
 if(d.photo)return turnPhoto(+d.photo)
 if(d.pic)return openPhotos([picBat(x,mode),picBat(state.y,mode)],+d.pic)
 if(d.zoom)return zoomTo(d.zoom==='fit'?1:d.zoom==='out'?scale/1.35:scale*1.35)
 if(id==='confirmPair'&&selection.length===2)return jump(pairPath(...selection),false,true)
 if(id==='saved')return listings('saved')
 if(id==='share')return share()
 if(id==='copy')return copyLink()
 if(id==='sendShare')return navigator.share({title:document.title,url:shareLink}).catch(()=>{})
 if(id==='counter')return shotPicker()
 if(id==='expand'||(id==='imagePane'&&!ignore))return enlarge()
 if(id==='minimize')return screenSize(false)
})
document.addEventListener('input',e=>{
 if(e.target.id==='degrees')command('feet',+e.target.value)
 if(e.target.id==='slidePhone')command('slide',+e.target.value)
})
$('model').addEventListener('operate',e=>operate(e.detail))
$('sheet').addEventListener('click',e=>{
 let b=e.target.getBoundingClientRect()
 if(e.target===$('sheet')&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))$('sheet').close()
})
$('sheet').addEventListener('close',()=>{if(!$('sheet').open){$('sheetBody').replaceChildren();sheetKind=''}})
$('lightbox').addEventListener('close',()=>{if(!$('lightbox').open){$('zoomed').removeAttribute('src');pointer.clear();if(location.hash==='#boards')history.replaceState(null,'','#view/b01')}})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target.tagName==='INPUT'||$('sheet').open)return
 if($('lightbox').open){
  if(e.key==='ArrowLeft'||e.key==='ArrowRight')turnPhoto(e.key==='ArrowLeft'?-1:1)
  if(['+','=','-','0'].includes(e.key))zoomTo(e.key==='0'?1:scale*(e.key==='-'?.8:1.25))
  return
 }
 if(e.key==='Escape'&&document.body.classList.contains('locked'))return screenSize(false)
 if(e.target===$('model')||document.body.classList.contains('locked'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();const d=e.key==='ArrowLeft'?-1:1
  if(state.page==='view'&&(!e.shiftKey||state.mode==='model'))other(d);else slideAt(d)
 }
})
addEventListener('hashchange',()=>show(true))
addEventListener('resize',()=>{if($('lightbox').open)applyPan()})
if(!openOld()){show();window.designBookReady=true;$('startup').hidden=true}
})()

