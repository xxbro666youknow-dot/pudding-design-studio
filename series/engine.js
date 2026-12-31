(function(){
'use strict'
let T,canvas,renderer,scene,camera,group,shadow,env,paintId=0,field,active=0,row,fail
const base=()=>({a:45,e:29.4,scale:1,foot:0,out:0,room:'',slide:0,neighbor:0,c:'base',lit:true})
let view=base(),points=new Map(),press=0,hinge,extremes=[]
let current='',meshes=[],libs=null,resetOnLost=false,controller,roomController
const scriptFile=url=>new Promise((ok,ng)=>{
 const s=document.createElement('script');s.onload=()=>{s.remove();ok()}; s.onerror=()=>{s.remove();ng(Error('文件无法读取'))};s.src=url;document.head.appendChild(s)
})
const load=url=>scriptFile(url).catch(()=>new Promise(r=>setTimeout(r,550)).then(()=>scriptFile(url)))
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),hex=s=>new T.Color('#'+s)
function environment(){
 const w=384,h=192,buf=new Uint16Array(w*h*4)
 function tile(x,y,t,r) {const d=Math.abs(x-t);return Math.min(d,1-d)<r}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const u=x/w,v=y/h,i=4*(x+y*w)
  let m=.14+.22*v
  if(v>.41&&v<.49)m=.068
  if(v<.21)m=.54
  if(tile(u,v,.77,.125)&&v>.53&&v<.78)m=1.8
  if(tile(u,v,.23,.080)&&v>.57&&v<.82)m=1.45
  if(tile(u,v,.41,.008)&&v>.45&&v<.86)m=4.85
  if(tile(u,v,.13,.116)&&v>.62&&v<.643)m=6.3
  if(tile(u,v,.995,.126)&&v>.714&&v<.736)m=5.6
  if(tile(u,v,.86,.009)&&v>.46&&v<.83)m=3.2
  if(tile(u,v,.566,.02)&&v>.46&&v<.81)m=.028
  buf[i]=T.DataUtils.toHalfFloat(m*.99);buf[i+1]=T.DataUtils.toHalfFloat(m)
  buf[i+2]=T.DataUtils.toHalfFloat(m*1.04);buf[i+3]=T.DataUtils.toHalfFloat(1)
 }
 let tx=new T.DataTexture(buf,w,h,T.RGBAFormat,T.HalfFloatType)
 tx.mapping=T.EquirectangularReflectionMapping;tx.needsUpdate=true
 let pmrem=new T.PMREMGenerator(renderer),target=pmrem.fromEquirectangular(tx);pmrem.dispose();tx.dispose()
 return target
}
function shadowTex(){
 let c=document.createElement('canvas');c.width=384;c.height=256
 let a=c.getContext('2d');a.fillStyle='rgba(27,37,64,.45)';a.filter='blur(17px)'
 a.beginPath();if(a.roundRect)a.roundRect(50,49,286,153,42);else a.rect(50,49,286,153)
 a.fill();a.filter='blur(9px)';a.fillStyle='rgba(25,31,56,.29)';a.fill()
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function init(){
 if(renderer)return
 T=window.THREE
 const params={alpha:true,stencil:true,antialias:true,powerPreference:'low-power',preserveDrawingBuffer:false}
 const context=canvas.getContext('webgl2',params)||canvas.getContext('webgl',params)
 if(!context)throw Error('此设备未启用 WebGL')
 renderer=new T.WebGLRenderer({canvas,context,...params})
 renderer.setPixelRatio(1);renderer.outputColorSpace=T.SRGBColorSpace
 T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }',
 'vec3 CustomToneMapping( vec3 color ) { vec3 x=max(color*toneMappingExposure, vec3(0.0)); vec3 knee=vec3(.58);return min(x,knee)+.42*(1.-exp(-max(x-knee,vec3(0.0))/.42)); }')
 renderer.toneMapping=T.CustomToneMapping;renderer.toneMappingExposure=.8
 scene=new T.Scene();camera=new T.PerspectiveCamera(18,1,1,1800);camera.up.set(0,0,1)
 env=environment();scene.environment=env.texture
 let hemi=new T.HemisphereLight(0xf0f4ff,0xf2e6e0,.88);hemi.position.set(0,0,1);scene.add(hemi)
 function lamp(pos,strength,col){let ob=new T.DirectionalLight(col,strength);ob.position.set(...pos);scene.add(ob)}
 lamp([-48,-45,108],1.72,0xfffaf7);lamp([88,24,68],.92,0xf3f7ff);lamp([42,-53,8],.42,0xfffaf4)
 let geo=new T.PlaneGeometry(1,1),mat=new T.MeshBasicMaterial({map:shadowTex(),transparent:true,opacity:.5,depthWrite:false})
 shadow=new T.Mesh(geo,mat);shadow.position.set(0,.6,-.25);shadow.renderOrder=-3;scene.add(shadow)
 group=new T.Group();scene.add(group)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();resetOnLost=true;if(field)fail('图形资源不足，请切回成图或重新打开。')})
 canvas.addEventListener('webglcontextrestored',()=>{resetOnLost=false;if(field)focus()})
 setupControls()
 new ResizeObserver(()=>focus()).observe(canvas)
}
function draw(){
 paintId=0;if(!field||!renderer||!meshes.length||resetOnLost||canvas.clientWidth<5||canvas.clientHeight<5)return
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2050000/w/h))
 let rw=Math.floor(w*dpr),rh=Math.floor(h*dpr)
 if(canvas.width!==rw||canvas.height!==rh)renderer.setSize(rw,rh,false)
 camera.aspect=w/h;camera.updateProjectionMatrix()
 const a=view.a*Math.PI/180,e=view.e*Math.PI/180
 const u=Math.cos(a),v=Math.sin(a),ce=Math.cos(e),se=Math.sin(e)
 const dir=new T.Vector3(v*ce,-u*ce,se),right=new T.Vector3(u,v,0),up=new T.Vector3(-v*se,u*se,ce)
 const tangent=Math.tan(Math.PI/20), tx=tangent*camera.aspect,ty=tangent
 let l=Infinity,r=-l,b=l,t=-l,alongMin=l,alongMax=-l
 for(let p of extremes){
   const x=p.dot(right),y=p.dot(up),depth=p.dot(dir)
   alongMin=Math.min(alongMin,depth);alongMax=Math.max(alongMax,depth)
   l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y)
 }
 const cx=(l+r)/2,cy=(b+t)/2
 let d=0,margin=view.room==='desk'?1.32:view.room==='wall'?1.27:1.245
 for(let p of extremes){
  d=Math.max(d, p.dot(dir)+margin*Math.max(Math.abs(p.dot(right)-cx)/tx,Math.abs(p.dot(up)-cy)/ty))
 }
 const origin=right.clone().multiplyScalar(cx).addScaledVector(up,cy).addScaledVector(dir,15*se)
 camera.position.copy(origin).addScaledVector(dir,(d-15*se)/view.scale)
 camera.lookAt(origin)
 const dist=camera.position.dot(dir)
 camera.near=Math.max(0.25,dist-alongMax-20)
 camera.far=Math.max(camera.near+80,dist-alongMin+100)
 camera.updateProjectionMatrix()
 shadow.visible=view.e>2&&view.room!=='wall';if(extraShadow)extraShadow.visible=view.room==='desk'&&shadow.visible;shadow.material.opacity=.58*clamp((view.e-2)/18,.05,1)
 renderer.render(scene,camera)
}
function focus(){if(!paintId&&field)paintId=requestAnimationFrame(draw)}
function fit(){
 if(row.set==='a')Object.assign(view,{a:view.foot?(view.out?118:-142):view.out?22:33,e:view.foot?(view.out?36:23):view.out?40:31})
 else if(view.room==='desk')Object.assign(view,{a:15,e:48})
 else if(view.room==='wall')Object.assign(view,{a:40,e:7})
 else if(view.foot>0)Object.assign(view,{a:view.out?132:-138,e:view.out?37:24})
 else if(view.out===2)Object.assign(view,{a:32,e:39.5})
 else if(view.out===1)Object.assign(view,{a:70,e:25})
 else Object.assign(view,{a:45,e:29.4})
 view.scale=1;focus()
}
function setupControls(){
 let tap=null
 canvas.addEventListener('pointerdown',e=>{tap=(!points.size&&e.button===0)?{x:e.clientX,y:e.clientY,id:e.pointerId}:null})
 canvas.addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>6)tap=null})
 canvas.addEventListener('pointerup',e=>{
   if(view.room){tap=null;return}
   if(!tap||tap.id!==e.pointerId||!current||!field)return
   tap=null
   let r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-2*(e.clientY-r.top)/r.height),camera)
   let obj=ray.intersectObjects(meshes.filter(o=>o.visible),false)[0]?.object
   if(!obj)return
   let action=obj.userData.tap
   if(action)canvas.dispatchEvent(new CustomEvent('operate',{detail:action}))
 })
 const separation=()=>{const p=Array.from(points.values());return p.length<2?0:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}
 canvas.addEventListener('pointerdown',e=>{if(e.button>0)return;canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});press=separation();canvas.classList.add('turning')})
 canvas.addEventListener('pointermove',e=>{
  let o=points.get(e.pointerId);if(!o||!field)return
  const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY
  if(points.size===1){view.a-=dx*.44;view.e=clamp(view.e+dy*.4,-88.8,88.8)}
  else{let q=separation();if(press>4)view.scale=clamp(view.scale*q/press,.64,3.1);press=q}
  focus()
 })
 for(let k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{points.delete(e.pointerId);press=separation();if(!points.size)canvas.classList.remove('turning')})
 canvas.addEventListener('wheel',e=>{if(!field)return;e.preventDefault();view.scale=clamp(view.scale*Math.exp(-e.deltaY*.0015),.64,3.1);focus()},{passive:false})
 canvas.addEventListener('dblclick',fit)
 canvas.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-14,0],ArrowRight:[14,0],ArrowUp:[0,12],ArrowDown:[0,-12]}
  if(delta[e.key]){e.preventDefault();e.stopPropagation();view.a+=delta[e.key][0];view.e=clamp(view.e+delta[e.key][1],-88.8,88.8);focus()}
  if(e.key==='+'||e.key==='-'){e.preventDefault();zoom(e.key==='+'?1.2:.84)}
  if(e.key==='Home'){e.preventDefault();fit()}
 })
}

let roomParts=[],roomTicket=0,roomReady=null,kit=null,extraShadow=null
function forgetRoom(){
 roomTicket++;roomController?.abort();roomReady=null
 if(view.room)Object.assign(view,base())
 for(let o of roomParts){group.remove(o);o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}
 roomParts=[]
 if(extraShadow){scene.remove(extraShadow);extraShadow=null}
 kit=null;view.room='';view.slide=0;view.neighbor=0
 if(canvas){canvas.dataset.room='';canvas.dataset.neighbor='';canvas.dataset.slide=''}
}
function phoneTexture(meta,g){
 const w=72.05,h=150.14,px=11
 const c=document.createElement('canvas');c.width=Math.round(w*px);c.height=Math.round(h*px)
 const d=c.getContext('2d'),x=w/2,y=h/2+11.70
 d.scale(c.width/w,c.height/h);d.fillStyle='#0a1021';d.fillRect(0,0,w,h)
 d.beginPath();if(d.roundRect)d.roundRect((w-69.38)/2,(h-147.48)/2,69.38,147.48,9.77);else d.rect(1.34,1.34,w-2.68,h-2.68)
 d.save();d.clip()
 const f=d.createRadialGradient(53,21,1,53,21,133)
 for(let [u,k]of [[0,'#526ea1'],[.25,'#334b7a'],[.58,'#172947'],[1,'#060d1f']])f.addColorStop(u,k)
 d.fillStyle=f;d.fillRect(0,0,w,h);d.restore()
 const oval=(x0,y0,r,c)=>{d.beginPath();d.arc(x0,y0,r,0,Math.PI*2);d.fillStyle=c;d.fill()}
 oval(x,h/2-68.5,1.63,'#070c1a');oval(x,h/2-68.5,1.07,'#1c2740')
 d.lineCap='round';d.strokeStyle='#6b7fa0';d.lineWidth=1.25;d.beginPath();d.arc(x,y,13.3,0,2*Math.PI);d.stroke()
 d.strokeStyle='#94d4ff';d.lineWidth=1.39;d.beginPath();d.arc(x,y,13.3,-Math.PI/2,-Math.PI/2+2*Math.PI*.46);d.stroke()
 d.strokeStyle='#8390ab';d.lineWidth=.66;d.beginPath();d.moveTo(x-11.75,h/2+70.34);d.lineTo(x+11.75,h/2+70.34);d.stroke()
 d.font='bold 5.8px Arial';d.fillStyle='#eff6ff';d.textAlign='center';d.textBaseline='middle';d.fillText('46%',x,y+3.62)
 d.beginPath()
 for(let [u,v]of [[.39,3.15],[-2.2,-.25],[-.32,-.25],[-.61,-2.98],[2.21,.56],[.25,.56]])d.lineTo(x+u,y-4.31-v)
 d.closePath();d.fillStyle='#a6dbff';d.fill()
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace
 texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 const pos=g.attributes.position,u=new Float32Array(2*pos.count)
 for(let i=0;i<pos.count;i++){u[2*i]=(pos.getX(i)-meta.phone[0])/w+.5;u[2*i+1]=(pos.getY(i)-meta.phone[1])/h+.5}
 g.setAttribute('uv',new T.BufferAttribute(u,2))
 return new T.MeshBasicMaterial({map:texture,toneMapped:false})
}
function createRoom(){
 if(kit)return
 const [meta,bin]=roomReady
 if(bin.byteLength!==meta.size)throw Error('场景文件不全')
 const buf=bin.byteOffset?bin.slice().buffer:bin.buffer
 const colors={gun:'909398',inside:'0A101A',frame:'BCCDE0',seam:'929EB3',case:'BAC3D5',glass:'09132D',optic:'262E45',oled:'0B1532',hint:'546D91',signal:'8DC6FF',tile:'FEFEFF',base:'B9C3D1',bay:'283048',cord:'D0D7E7',cordrib:'EDF4FF',shell:'8DA2C2',clash:'F55C38'}
 const pt=new T.Vector3()
 for(const [kind,name,c,off,l,nf]of meta.parts){

  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf,off,l*3),3))
  g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buf,off+12*l,l*3),3,true))
  g.setIndex(new T.BufferAttribute(new Uint16Array(buf,off+18*l,nf),1))
  let mp={color:hex(colors[c]),roughness:c==='frame'?.215:.41,metalness:c==='frame'||c==='gun'?.79:0}
  if(c==='tile'){
   let cc=new Float32Array(l*3)
   for(let i=0;i<l;++i){
    pt.fromBufferAttribute(g.attributes.position,i)
    const dark= Math.abs(pt.x)<23&&pt.z<2&&pt.z>-44&&Math.abs(g.attributes.normal.getY(i))<.94
    cc.set(dark?[.06,.086,.13]:[1,1,1],i*3)
   }
   g.setAttribute('color',new T.BufferAttribute(cc,3));mp.vertexColors=true
  }
  let mat=c==='glass'?phoneTexture(meta,g):new T.MeshStandardMaterial(mp)
  let ob=new T.Mesh(g,mat);ob.name=name;ob.role=kind;if(c==='clash')ob.material.toneMapped=false;ob.visible=false;ob.matrixAutoUpdate=false
  g.computeBoundingBox()
  ob.samples=[]
  for(let i=0;i<l;i+=Math.max(1,Math.floor(l/200)))ob.samples.push(new T.Vector3().fromBufferAttribute(g.attributes.position,i))
  group.add(ob);roomParts.push(ob)
 }
 extraShadow=shadow.clone();extraShadow.scale.set(78*1.35,153*1.33,1);extraShadow.visible=false;scene.add(extraShadow)
 kit=meta
}
function roomPose(){
 if(!kit)return
 let desk=view.room==='desk',wall=view.room==='wall'
 for(let m of roomParts){
  let s=m.role
  m.visible=desk?(s==='desk'||(s==='extra'&&view.slide>0)):wall?(s==='wall'||(s==='gauge'&&view.neighbor===38)||(s==='wide'&&view.neighbor===46)):false
  if(!m.visible)continue
  if(s==='extra'){m.matrix.makeScale(view.slide,1,1);m.matrix.setPosition(kit.start,0,0)}
  else m.matrix.makeTranslation(desk?view.slide:0,0,0)
  m.matrixWorldNeedsUpdate=true
  for(let p of m.samples)extremes.push(p.clone().applyMatrix4(m.matrix))
 }
 if(desk){
  extraShadow.position.set(kit.phone[0]+view.slide,kit.phone[1],-.21)
 }
}
async function experiment(k){
 const ticket=++roomTicket
 if(!field||current!=='b01')return
 if(k==='none'){forgetRoom();apply('rest');return view}
 if(!kit){
  roomController?.abort()
  roomController=new AbortController()
  const data=await readData('room',roomController.signal)
  if(ticket!==roomTicket||!field||current!=='b01')return
  roomReady=data
  createRoom()
  roomReady=null
 }
 let wall=k==='wall'
 let neutral=view.c==='clay'
 Object.assign(view,base(),{room:k,slide:0,neighbor:wall?38:0,foot:wall?90:0,out:wall?0:2})
 if(neutral)colorize();else place()
 fit();return view
}

function clear(){
 forgetRoom()
 if(!group)return
 for(let ob of meshes){group.remove(ob);ob.geometry.dispose();ob.material.dispose();if(ob.liner)ob.liner.material.dispose()}
 meshes=[];extremes=[];current='';renderer.renderLists.dispose()
}
function attach(m,binary){
 if(binary.byteLength!==m.raw||m.id!==row.key)throw Error('模型不匹配')
 const buf=binary.byteOffset?binary.slice().buffer:binary.buffer
 clear()
 for(let part of m.parts){
  const n=part.length,N=part.count
  const g=new T.BufferGeometry(),p=new Float32Array(n*3),nor=new Float32Array(n*3)
  if(part.base){
   const r=new Uint16Array(buf,part.v,n*6)
   for(let ch=0;ch<6;ch++){
    let total=0,c=ch%3,q=ch*n
    for(let j=0;j<n;j++){
     total=(total+r[q+j])&65535
     if(ch<3)p[3*j+c]=part.base[c]+part.step[c]*total
     else nor[3*j+c]=((total<<16)>>16)/32767
    }
   }
  }else{
  const c0=new Uint8Array(buf,part.p,n*12),r=new Uint16Array(buf,part.v,n*3),prior=new Uint32Array(p.buffer)
  for(let ch=0;ch<3;ch++){
   let position=0,s=0,at=ch*4*n
   for(let j=0;j<n;j++){
    const delta=c0[at+j]|(c0[at+n+j]<<8)|(c0[at+2*n+j]<<16)|(c0[at+3*n+j]<<24)
    position=(position+delta)>>>0;prior[3*j+ch]=position
    s=(s+r[ch*n+j])&65535;nor[3*j+ch]=((s<<16)>>16)/32767
   }
  }
  }
  const Idx=part.u32?Uint32Array:Uint16Array,f=new Idx(buf,part.f,N),it=new Idx(N)
  let prev=0
  for(let j=0;j<N;j++){it[j]=prev+f[j];prev=it[j];if(prev>=n)throw Error('几何数据不完整')}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(nor,3))
  g.setIndex(new T.BufferAttribute(it,1));g.computeBoundingSphere()
  const mat=new T.MeshStandardMaterial()
  let o=new T.Mesh(g,mat);o.userData=part;o.matrixAutoUpdate=false
  if(part.m==='02'&&renderer.getContext().getContextAttributes().stencil){
   o.liner=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.25,toneMapped:false,stencilWrite:true,stencilWriteMask:0,stencilRef:0,stencilFunc:T.EqualStencilFunc,envMapIntensity:.54}))
   o.liner.renderOrder=2;o.add(o.liner)
  }
  o.samples=[]
  for(let a=0;a<n;a+=Math.max(1,Math.floor(n/1800)))o.samples.push(new T.Vector3(p[3*a],p[3*a+1],p[3*a+2]))
  meshes.push(o);group.add(o)
 }
 hinge=m.hinge;shadow.scale.set(m.size[0]*1.33,m.size[1]*1.54,1)
 current=m.id;canvas.dataset.model=current;canvas.dataset.faces=m.faces
 colorize()
}
const tones={blue:['3350BB','408DFF','A5E1FF'],pink:['BA1C51','F44974','FFCEA5'],purple:['6242B6','9160F7','D8C8FF'],honey:['DA7412','FFBB38','FFE9A2']}
function colorize(){
 if(!current)return
 let neutral=view.c==='clay',s=tones[view.c]||[row.base,row.hex,row.high]
 let a=hex(s[0]),b=hex(s[1]),c=hex(s[2]),head=(row.set==='a'?[2,8]:[2,5]).includes(row.id)?'FCFCFD':tones[view.c]?s[1]:row.grip
 for(let o of meshes){
  let p=o.userData,k=p.m,g=o.geometry
  o.material.dispose();let mat
  if(o.liner){o.liner.visible=!neutral;o.liner.material.color.copy(a).lerp(b,.72)}
  const metal=['06','07','08','09','14'].includes(k)
  let col={'01':'F7F8FB','02':'FFEBDA','02B':s[1],'03':'FFFFFF','04':head,'05':row.set==='a'?head:!tones[view.c]&&row.id===1?'FFB54A':s[1],'06':'BCC4D1','07':'B6C0CF','08':'717984','09':'E9AF53','10':s[1],'11':'B7BCC9','12':'FAFAFC','13':'EDEFF0','14':'E1E2E7','15':'B8C0CD','16':'ACB2C1','17':'FAFAFB','18':'171F32','19':'464B50','20':'646B7A','21':'FFFFFF','22':'6E737F','23':'9197A7','24':'FFFCEF','25':s[0]}[k]||'FFFFFF'
  if(neutral&&!metal&&k!=='18')col=({'01':'F7F7FA','02':'B0BACB','02B':'A7ADBE','04':'CFD5DE','05':'D5DAE7','15':'A4AAB7','17':'E5EAF1','23':'8993A5'})[k]||'CED4E0'
  if(k==='02'&&!neutral){
   mat=new T.MeshPhysicalMaterial({color:hex(s[1]).lerp(hex('FFFFFF'),.48),transparent:true,opacity:.1,roughness:.16,metalness:.02,depthWrite:false,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:1.35})
   o.renderOrder=3
  }else if(k==='03'&&!neutral){
   let pos=g.attributes.position,colors=new Float32Array(pos.count*3),temp=new T.Color()
   for(let i=0;i<pos.count;i++){
    let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    let v=clamp(.18+z/72+y/142-x/202,0,1)
    if(row.set==='b'&&row.id===5)v=clamp(.38-x/145+y/198+z/113,0,1)
    if(row.set==='a'&&row.id===9)v=clamp(.56-x/123+y/106,0,1)
    if(v<.58)temp.copy(a).lerp(b,v/.58);else temp.copy(b).lerp(c,(v-.58)/.42)

    if(row.set==='a'&&row.id===6)temp.multiplyScalar(.875+.125*Math.cos(x*3.05))
    temp.toArray(colors,i*3)
   }
   if(g.getAttribute('color')){g.attributes.color.array.set(colors);g.attributes.color.needsUpdate=true}else g.setAttribute('color',new T.BufferAttribute(colors,3))
   mat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.225,clearcoat:.47,clearcoatRoughness:.175,envMapIntensity:.72,toneMapped:false})
  }else if(k==='21'||k==='22'||k==='23'||k==='24'||k==='25'){
   mat=new T.MeshBasicMaterial({color:hex(col),toneMapped:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  }else{
   mat=new T.MeshStandardMaterial({color:hex(col),roughness:metal?.245:(k==='04'?.41:.34),metalness:metal?.88:0,envMapIntensity:metal?1.64:.84})
   if(k==='01'){
    if(!g.getAttribute('color')){
     let pos=g.attributes.position,colors=new Float32Array(pos.count*3)
     for(let i=0;i<pos.count;i++){
      let h=clamp(pos.getZ(i)/16,0,1),v=.85+.15*h
      colors.set([v*.993,v,v*1.009],3*i)
     }
     g.setAttribute('color',new T.BufferAttribute(colors,3))
    }
    mat.vertexColors=true;mat.roughness=.405
   }
   if(k==='04'||k==='05'||k==='10')mat.toneMapped=false
   if(k==='02')o.renderOrder=0
  }
  if(!mat.transparent){mat.stencilWrite=true;mat.stencilRef=(k==='03'||k==='02B'||p.group==='print')?1:0;mat.stencilZPass=T.ReplaceStencilOp}
  o.material=mat
 }
 place()
}
function place(){
 if(!current)return
 const R=new T.Matrix4().makeTranslation(...hinge)
   .multiply(new T.Matrix4().makeRotationX(-view.foot*Math.PI/180))
   .multiply(new T.Matrix4().makeTranslation(-hinge[0],-hinge[1],-hinge[2]))
 extremes=[]
 for(let m of meshes){
  let d=m.userData
  m.visible=(d.group!=='cord'||view.out===2)&&(d.group!=='bridge'||view.out===1)&&(view.c!=='clay'||!(d.group==='print'||d.m==='03'))&&(view.lit||!(d.m==='24'||d.m==='25'))
  if(view.room)m.visible=m.visible&&d.group!=='cord'&&d.group!=='bridge'
  if(row.set==='a'){
   let tr=(view.out&&d.take)||(view.foot&&d.wall)
   if(tr)m.matrix.set(...tr);else m.matrix.identity()
  }else if(view.room==='desk'&&d.group==='grip'){
   m.matrix.set(...kit.grip);m.matrix.elements[12]+=view.slide
  }else if(d.group==='plug') {
   if(view.foot===90&&d.wall)m.matrix.set(...d.wall)
   else m.matrix.copy(R)
  } else if(view.out===1&&d.lift)m.matrix.set(...d.lift)
  else if(view.out===2&&d.take)m.matrix.set(...d.take)
  else m.matrix.identity()
  m.matrixWorldNeedsUpdate=true
  if(m.visible)for(const v of m.samples)extremes.push(v.clone().applyMatrix4(m.matrix))
 }
 roomPose()
 Object.assign(canvas.dataset,{room:view.room,slide:view.slide,neighbor:view.neighbor,state:['rest','lift','wire'][view.out],angle:view.foot,color:view.c,lit:view.lit})
 focus()
}
function zoom(pct){view.scale=clamp(view.scale*pct,.64,3.1);focus()}
function apply(cmd,arg){
 switch(cmd){
  case 'slide':view.slide=clamp(Number(arg),0,250);place();break
  case 'neighbor':view.neighbor=Number(arg);place();break
  case 'edge':Object.assign(view,{a:90,e:.05,scale:1.06});focus();break
  case 'wire':view.out=clamp(Number(arg),0,2);if(row.set==='a'&&view.out===1)view.out=2;view.lit=view.out!==1;place();fit();break
  case 'feet':{const to=clamp(Number(arg),0,90);const was=view.foot;view.foot=row.set==='a'&&to?90:to;place();if(!was||!to)fit();break}
  case 'light':view.lit=!view.lit;if(view.c==='clay'){view.c='base';colorize()}place();break
  case 'color': view.c=arg;colorize();break
  case 'plus': zoom(1.2);break
  case 'minus': zoom(1/1.2);break
  case 'rest': forgetRoom();Object.assign(view,base());colorize();fit();break
  case 'home': fit();break
  case 'orbit': if(Array.isArray(arg)&&arg.length===3&&arg.every(Number.isFinite)){view.a=arg[0]%360;view.e=clamp(arg[1],-88.8,88.8);view.scale=clamp(arg[2],.64,3.1);focus()}break
  case 'read': Object.assign(view,{a:45,e:23,scale:1});focus();break
  case 'left': Object.assign(view,{a:-99,e:11,scale:1.03});focus();break
  case 'right':Object.assign(view,{a:83,e:15,scale:1.04});focus();break
  case 'front':Object.assign(view,{a:0,e:1,scale:1.04});focus();break
  case 'top':Object.assign(view,{a:0,e:88.7,scale:1.03});focus();break
  case 'bottom':Object.assign(view,{a:0,e:-87.8,scale:1.02});focus();break
  case 'rear':Object.assign(view,{a:-153,e:17,scale:1.03});focus();break
 }
 return view
}
function sleep(){
 ++active;field=false;controller?.abort();points.clear()
 if(paintId)cancelAnimationFrame(paintId)
 paintId=0
 if(renderer){clear();renderer.clear(true,true,true)}
 if(canvas){canvas.dataset.model='';canvas.classList.remove('turning')}
}
// Exact decoded sizes, including when Pages adds its own gzip transfer encoding.
const byteCounts={"a01":3534071,"a02":2597468,"a03":4941870,"a04":3606975,"a05":2237063,"a06":5349229,"a07":3179090,"a08":3703553,"a09":1666100,"a10":3910664,"b01":4804750,"b02":2922939,"b03":3880991,"b04":3404317,"b05":4303319,"room":1323214}
async function readData(key,signal,onProgress){
 for(let attempt=0;attempt<2;attempt++){
  if(signal.aborted)throw new Error('已切换设计')
  const stop=new AbortController(),cancel=()=>stop.abort()
  signal.addEventListener('abort',cancel,{once:true})
  let timer
  const watch=()=>{clearTimeout(timer);timer=setTimeout(cancel,attempt?24000:8500)}
  try{
   watch()
   const r=await fetch('series/shapes/'+key+'.bin',{signal:stop.signal,cache:attempt?'reload':'default'})
   if(!r.ok)throw Error('没有收到模型')
   const len=byteCounts[key]
   if(!len||len>10000000)throw Error('不支持的文件')
   const bytes=new Uint8Array(len)
   if(r.body&&typeof r.body.getReader==='function'){
    const reader=r.body.getReader()
    let received=0,last=-1
    for(;;){
     const piece=await reader.read()
     if(piece.done)break
     watch()
     bytes.set(piece.value,received)
     received+=piece.value.byteLength
     const pct=Math.min(99,Math.round(100*received/len))
     if(last!==pct){onProgress?.(pct);last=pct}
    }
    if(received!==len)throw Error('资料没有载完')
   }else{
    clearTimeout(timer);timer=setTimeout(cancel,55000)
    const data=await r.arrayBuffer()
    if(data.byteLength!==len)throw Error('资料没有载完')
    bytes.set(new Uint8Array(data))
   }
   clearTimeout(timer)
   if(signal.aborted||stop.signal.aborted)throw Error('传输中断')
   return await unpack(bytes.buffer)
  }catch(error){
   cancel()
   if(signal.aborted||attempt)throw error
   onProgress?.(-1)
   await new Promise(r=>setTimeout(r,650))
  }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
 }
}
async function unpack(buf){
 const length=new DataView(buf).getUint32(0,true)
 if(length>60000||length+4>buf.byteLength)throw Error('文件格式不对')
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,length)))
 const data=new Uint8Array(buf,4+length)
 let bin
 if(typeof DecompressionStream!=='undefined'){
  try{const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate'))
   bin=new Uint8Array(await new Response(stream).arrayBuffer())}catch{}
 }
 if(!bin){
  if(!window.pako)await load('inflate.js')
  bin=window.pako.inflate(data)
 }
 if(bin.byteLength!==(meta.raw||meta.size))throw Error('文件不完整')
 return [meta,bin]
}
async function start(ob,raw,done,bad,onProgress){
 sleep()
 field=true;const id=++active
 row=raw;view=base();canvas=ob;fail=bad
 controller=new AbortController()
 const signal=controller.signal
 let timer=setTimeout(()=>{if(id===active)controller.abort()},180000)
 try{
  if(!libs)libs=load('three.min.js').catch(err=>{libs=null;throw err})
  const [_,data]=await Promise.all([libs,readData(row.key,signal,onProgress)])
  if(id!==active)return
  init();attach(...data);fit()
  if(paintId){cancelAnimationFrame(paintId);paintId=0}
  draw();done(view)
 }catch(e){
  if(id!==active)return
  controller?.abort()
  const noGL=!renderer&&(!!window.THREE&&/WebGL|context|graphic/i.test(e.message)||resetOnLost)
  if(noGL)canvas.dataset.unsupported='1'
  if(field)bad(noGL?'此浏览器暂时不能转动模型。可切换渲染图，查看全部角度。':'三维没有载完，请重试或先看渲染图。')
 }finally{clearTimeout(timer)}
}
window.PuddingStudio={start,sleep,apply,experiment,peek:()=>({...view})}
})()
