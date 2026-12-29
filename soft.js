/* Canvas fallback for devices without a WebGL context.
   Real geometry, colours, camera and moving parts use the same Desk as the accelerated path. */
;(()=>{
'use strict'
const T=window.THREE, clamp=(x,l=0,h=1)=>Math.max(l,Math.min(h,x))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const bell=(x,w)=>{let t=x/w;return Math.exp(-t*t)}
function panel(x,y,z,w,h,r,k){
 const m=1/Math.sqrt(x*x+y*y+z*z),f=1/Math.sqrt(x*x+z*z)
 const X=x*m,Y=y*m,Z=z*m,a=-z*f,b=x*f,c=-b*Y,d=b*X-a*Z,e=a*Y
 const cr=Math.cos(r),sr=Math.sin(r),p=(a*cr-c*sr)/w,q=-d*sr/w,u=(b*cr-e*sr)/w
 const i=(a*sr+c*cr)/h,j=d*cr/h,l=(b*sr+e*cr)/h
 return (rx,ry,rz)=>{
  const dot=X*rx+Y*ry+Z*rz
  if(dot<.02)return 0
  const x=p*rx+q*ry+u*rz,y=i*rx+j*ry+l*rz
  if(Math.abs(x)>1+k||Math.abs(y)>1+k)return 0
  return (1-smooth(1-k,1+k,Math.sqrt(Math.sqrt(x*x*x*x+y*y*y*y))))*smooth(.02,.6,dot)
 }
}
const A=panel(-.61,.66,-.59,.33,.45,-.48,.85),B=panel(.8,.51,-.47,.08,.59,.25,.38),C=panel(-.83,.055,.37,.07,.87,-.15,.59),D=panel(.53,.81,.5,.55,.074,-.51,.4)
const E=panel(-.44,.82,.18,.61,.245,.36,.69),F=panel(.59,-.63,-.42,.53,.093,.18,.44),G=panel(.15,.7,-.8,.52,.03,.12,.37),V=panel(-.24,-.74,.2,.60,.25,.16,.96)
const STRIDE=9
function vertices(mesh,cam,m,arr,w,h,zoom){
 const attrs=mesh.geometry.attributes,pts=attrs.position.array,ns=attrs.normal.array,aux=attrs.aux.array
 const uni=mesh.material.uniforms,k=uni.type.value,high=uni.col2.value,col=uni.col.value,ref=uni.reflex.value
 const clean=uni.clean.value,rough=uni.rough.value,split=uni.split.value,ang=uni.sun.value,fade=uni.fade.value
 const ca=Math.cos(ang),sa=Math.sin(ang),clr=uni.clarity.value,hr=uni.heritage.value
 const M=m.elements,W=mesh.matrixWorld.elements
 const ix=M[0],iy=M[4],iz=M[8],ox=M[12],jx=M[1],jy=M[5],jz=M[9],oy=M[13],kx=M[2],ky=M[6],kz=M[10],oz=M[14]
 const bill=uni.bill.value,hinge=uni.hng.value
 for(let t=0,p=0,q=0;t<pts.length;t+=3,p+=STRIDE,q+=2){
  const x=pts[t],y=pts[t+1],z=pts[t+2],a=ns[t],b=ns[t+1],c=ns[t+2]
  arr[p]=(ix*x+iy*y+iz*z+ox)*zoom+w/2-.5
  arr[p+1]=h/2-.5-(jx*x+jy*y+jz*z+oy)*zoom
  arr[p+2]=kx*x+ky*y+kz*z+oz+350
  const len=1/Math.sqrt(a*a+b*b+c*c||1),nx=(ix*a+iy*b+iz*c)*len,ny=(jx*a+jy*b+jz*c)*len,nz=(kx*a+ky*b+kz*c)*len,nw=(W[2]*a+W[6]*b+W[10]*c)*len
  const de=clamp(nz),rim=(1-de)*(1-de)*(1-de),rx=2*nz*(ca*nx-sa*ny),ry=2*nz*(sa*nx+ca*ny),rz=2*nz*nz-1
  const L=clamp(-.411*nx+.735*ny+.539*nz),S=clamp(.878*nx+.123*ny+.463*nz),up=ny*.48+.52
  const l1=A(rx,ry,rz),l2=B(rx,ry,rz),l3=C(rx,ry,rz),l4=D(rx,ry,rz),l5=E(rx,ry,rz),l6=F(rx,ry,rz),l7=V(rx,ry,rz),l8=G(rx,ry,rz)
  const light=.62*l1+.94*l2+.66*l3+.92*l4+.52*l5+.62*l6+.45*l7+.6*l8
  const tint=clamp(.38+.45*y/27-.28*x/42+.026*nw-.135*(1-de))
  let R=col.x,Gc=col.y,Bl=col.z,alpha=fade
  if(k<=0){
   const contact=clamp(1-z/7),broad=.8*L+.69*l5+.29*l1+.28*S
   const shade=1-(.16+.035*contact)*(1-Math.min(1,broad))-.074*(1-up)
   const hot=(1-split)*smooth(18,31,z)*Math.sqrt(Math.max(0,1-Math.max(nw,0)))*.049
   const gl=.025*light+.058*rim-.049*contact*uni.viewed.value,ed=rim*(1-.22*L)
   R=(R*shade-.028*(1-L)+gl+.02*up)*(1-hot)+ref.x*hot-.062*ed
   Gc=(Gc*shade-.012*(1-L)+gl+.016*up)*(1-hot)+ref.y*hot-.049*ed
   Bl=(Bl*shade+.026*(1-L)+gl+.008*up)*(1-hot)+ref.z*hot-.033*ed
   if(k===0){
    const bd=Math.max(Math.abs(x-hinge.x-8.28)-12.13,Math.abs(Math.abs(y-hinge.y)-6.35)-1.50)
    const slot=(1-smooth(-.14,.38,bd))*smooth(.02,1.75,z)*(1-smooth(7.66,8.08,z))*.85
    const r=1-.049*smooth(-3,36,x)*smooth(11,33,y+24)
    R=(R*(1-slot)+(.26+.1*de)*slot)*r;Gc=(Gc*(1-slot)+(.3+.1*de)*slot)*r;Bl=(Bl*(1-slot)+(.42+.1*de)*slot)*r
   }
  }else if(k===1||k===2||k===12){
   const height=smooth(.62,.945,nw),swell=bill?Math.hypot((x+1.3)/1.15,y-.3):0,trough=x-7.5-y*.09
   const zone=bill?(bill===1?1-smooth(13.5,19,swell):(1-smooth(8,15,Math.abs(trough)))*(1-smooth(11,17,Math.abs(y))))*height:0
   const amp=zone*clamp(.32+Math.sqrt(Math.max(0,1-nw*nw))*2.8)
   const wrapped=clamp((-.65*ca+1.08*sa)*(nx-iz)+(.65*sa+1.08*ca)*(ny-jz),-.375,.375)
   if(k===2){
    const wide=(1-zone)*smooth(.955,.998,nw)
    const soft=clamp(.26*l1+.89*l2+.67*l3+.81*l4+.23*l5+.56*l6+.15*l7+.64*l8)*(1-.46*zone-.74*wide)+amp*(.25*bell(wrapped-.152,.048)+.12*bell(wrapped+.155,.07))
    const sky=Math.pow(clamp(ny*.5+.5),2.4),edge=clamp(.023+.64*rim+.016*sky+split*.19,0,.82)
    const silk=Math.max(rough,.88*uni.frosty.value*smooth(.921,.993,Math.abs(nw)))
    const energy=soft*(.84-.64*silk)+.009*up*up*up+.045*wide*l1
    const fac=clamp(energy/(.001+energy+edge)+.115),coat=clamp(edge+energy+.26*silk+.035*split,.02,.94),q=.43+.4*sky,j=split*.99
    R=((ref.x*.74+.69*.26)*(1-j)+.415*j)*(1-fac)+(.68+.32*q)*fac
    Gc=((ref.y*.74+.83*.26)*(1-j)+.576*j)*(1-fac)+(.777+.223*q)*fac
    Bl=((ref.z*.74+.26)*(1-j)+.785*j)*(1-fac)+(.972+.016*q)*fac
    alpha*=clr<.65?.96+(coat-.96)*clr/.65:coat*(1-clr)/.35
   }else{
    R+=(high.x-R)*tint;Gc+=(high.y-Gc)*tint;Bl+=(high.z-Bl)*tint
    if(k===12){
     const j=.17+.15*rim,sd=.88+.085*L+.044*up
     R=(R*(1-j)+.315*j)*sd+.086*light;Gc=(Gc*(1-j)+.68*j)*sd+.086*light;Bl=(Bl*(1-j)+j)*sd+.086*light
    }else{
     const depth=.74+.16*de+.09*ny+.08*L+.034*S,vl=zone*(bill===1?bell(swell,9):bell(trough,3.8)),ng=amp*(.38+.47*clamp(Math.abs(wrapped)*4.35)),sh=amp*wrapped*3.75,dt=.969+.046*height+.022*L
     R=dt*(R*(1.01+.047*L)*(1-.044*vl-.056*ng)+.048*sh)+.085*(1-de)+.006*L
     Gc=dt*(Gc*depth*(1-.148*vl-.156*ng)+.149*sh)+.022*(1-de)+.036*L
     Bl=dt*(Bl*depth*.91*(1-.108*vl-.129*ng)+.12*sh)+.003*(1-de)+.007*L
     const haze=clamp(.094*light+.042*l5+.023*l1+.13*rim,0,.40),mul=.985+.025*smooth(3,24,z)
     R=((R*(1-.16*rim)+(col.x*.52+high.x*.48)*.16*rim)*(1-haze)+haze)*mul
     Gc=((Gc*(1-.16*rim)+(col.y*.52+high.y*.48)*.16*rim)*(1-haze)+.995*haze)*mul
     Bl=((Bl*(1-.16*rim)+(col.z*.52+high.z*.48)*.16*rim)*(1-haze)+.951*haze)*mul
     if(hr>0&&uni.rail.value>0){
      const i=clamp(aux[q]/127),j=clamp(aux[q+1]/127);R=(R*(1-i)+i)*(1-j)+.69*j;Gc=(Gc*(1-i)+.91*i)*(1-j)+.13*j;Bl=(Bl*(1-i)+.32*i)*(1-j)+.01*j
     }
    }
   }
  }else{
   let b=1,shine=0
   if(k===3){b=.725+.22*L+.095*S+.055*de+.037*rim;shine=.094*light+.024*l5}
   if(k===4){b=.425+.24*up+.091*de+.18*l5+.154*l1+.21*l2+.13*l4+.15*l3+.15*rim-.17*bell(ry-.1,.22)+.083*Math.sin(rx*7+z*.26);shine=.04*light;R+=.035*L;Gc+=.045*L;Bl+=.065*L}
   if(k===5){b=.6+.29*L+.21*rim+.1*de;shine=.05*light}
   if(k===6){b=.96+.072*L;shine=.024*rim}
   if(k===7){
    const d=1/Math.sqrt(7.84*(nx*nx+ny*ny)+nz*nz||1),j=smooth(.06,.84,de*d)
    R=.18+.67*j;Gc=.38+.575*j;Bl=.58+.415*j;alpha*=.86;shine=.07*rim+.2*light
   }
   if(k===8)b=.95+.12*uni.light.value
   if(k===9){shine=clamp(.15+light*.58+.34*rim);b=1-shine;alpha*=.61}
   if(k===10){b=.82+.12*L+.12*S+.06*up;shine=.038*light}
   if(k===11){b=.68+.28*L+.13*up;shine=.04*light}
   R=R*b+shine;Gc=Gc*b+shine;Bl=Bl*b+shine
  }
  if(clean){const y=(R*.26+Gc*.64+Bl*.1)*.91;R=.96*y+.0612;Gc=.98*y+.063;Bl=1.02*y+.0675}
  arr[p+3]=clamp(R)*255;arr[p+4]=clamp(Gc)*255;arr[p+5]=clamp(Bl)*255
  arr[p+6]=clamp(alpha);arr[p+7]=x;arr[p+8]=y
 }
}
function triangles(mesh,v,depth,rgba,w,h){
 const idx=mesh.geometry.index.array,uni=mesh.material.uniforms,heritage=uni.heritage.value
 const mask=heritage?uni.emblem.value.image.data:null,ink=uni.earlyInk.value,trans=mesh.material.transparent
 let count=0
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*STRIDE,b=idx[i+1]*STRIDE,c=idx[i+2]*STRIDE
  const x=v[a],y=v[a+1],x1=v[b],y1=v[b+1],x2=v[c],y2=v[c+1],dx=x1-x,dy=y1-y,s=x2-x,t=y2-y
  const det=dx*t-dy*s
  if(det>=-1e-8)continue
  const xlo=Math.max(0,Math.ceil(Math.min(x,x1,x2))),xhi=Math.min(w-1,Math.floor(Math.max(x,x1,x2)))
  const ylo=Math.max(0,Math.ceil(Math.min(y,y1,y2))),yhi=Math.min(h-1,Math.floor(Math.max(y,y1,y2)))
  if(xlo>xhi||ylo>yhi)continue
  count++
  const db=t/det,dc=-dy/det,eb=-s/det,ec=dx/det
  const min=-.0000005
  for(let py=ylo;py<=yhi;py++){
   let u=(xlo-x)*db+(py-y)*eb,j=(xlo-x)*dc+(py-y)*ec
   for(let px=xlo,pos=py*w+xlo;px<=xhi;px++,pos++,u+=db,j+=dc){
    if(u<min||j<min||u+j>1.0000005)continue
    const f=1-u-j,z=v[a+2]*f+v[b+2]*u+v[c+2]*j
    if(z<depth[pos])continue
    const off=pos*4
    let r=v[a+3]*f+v[b+3]*u+v[c+3]*j,g=v[a+4]*f+v[b+4]*u+v[c+4]*j,bv=v[a+5]*f+v[b+5]*u+v[c+5]*j
    if(mask){
     const X=(v[a+7]*f+v[b+7]*u+v[c+7]*j+1)*19.897+200,Y=(v[a+8]*f+v[b+8]*u+v[c+8]*j-heritage)*19.897+28
     if(X>=0&&X<400&&Y>=0&&Y<56){
      const l=mask[(Y|0)*400+(X|0)]/255
      r=r*(1-l)+ink.x*255*l;g=g*(1-l)+ink.y*255*l;bv=bv*(1-l)+ink.z*255*l
     }
    }
    if(!trans){
     depth[pos]=z;rgba[off]=r;rgba[off+1]=g;rgba[off+2]=bv;rgba[off+3]=255
    }else{
     const alpha=v[a+6]*f+v[b+6]*u+v[c+6]*j,under=rgba[off+3]/255*(1-alpha),out=under+alpha
     if(out>.0001){
      rgba[off]=(rgba[off]*under+r*alpha)/out
      rgba[off+1]=(rgba[off+1]*under+g*alpha)/out
      rgba[off+2]=(rgba[off+2]*under+bv*alpha)/out
      rgba[off+3]=out*255
     }
    }
   }
  }
 }
 return count
}
function floor(g,obj,cam,w,h,zoom){
 const u=obj.material.uniforms,a=u.opacity.value
 if(a<.01)return
 const m=cam.matrixWorldInverse.elements
 g.save();g.globalCompositeOperation='destination-over'
 g.setTransform(zoom*m[0],-zoom*m[1],zoom*m[4],-zoom*m[5],w/2+(m[12]-.17*m[8])*zoom,h/2-(m[13]-.17*m[9])*zoom)
 const L=u.size.value.x,W=u.size.value.y,r=u.rad.value
 if(Math.abs(m[10])>.015){
  g.fillStyle=u.move.value?'#774966':'#313956'
  for(let i=0;i<15;i++){
   const t=i/14,d=t*11-3.6,l=L+d,v=W+d
   g.globalAlpha=a*(.085*Math.exp(-9*t*t)+.014*Math.exp(-1.6*t*t))
   g.beginPath()
   if(g.roundRect)g.roundRect(-l+1.4,-v+.9,2*l,2*v,Math.max(1,Math.min(l,v,r+d)))
   else g.ellipse(1.4,.9,l*1.13,v*1.13,0,0,Math.PI*2)
   g.fill()
  }
  if(u.cord.value){
   g.strokeStyle='#313956';g.lineJoin='round';g.lineCap='round'
   for(let i=0;i<5;i++){
    g.globalAlpha=a*(.032+.036*(1-i/5));g.lineWidth=3+i*1.5
    g.beginPath();for(const p of u.wire.value)g.lineTo(p.x+.6,p.y+.6);g.stroke()
   }
  }
 }
 g.restore()
}
class SoftRenderer{
 constructor(canvas){
  this.canvas=canvas;this.soft=true;this.ctx=canvas.getContext('2d',{alpha:true})
  if(!this.ctx)throw Error('Browser 3D not available')
  this.info={memory:{geometries:0,textures:0},render:{triangles:0},programs:[]}
  this.renderLists={dispose:()=>{this.v=null}}
  this.matrix=new T.Matrix4()
 }
 setClearColor(){}
 setSize(w,h){
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;this.image=null;this.depth=null}
 }
 clear(){
  this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height)
  this.depth=this.image=this.v=null
 }
 dispose(){this.clear();this.setSize(1,1)}
 forceContextLoss(){}
 render(scene,cam){
  const w=this.canvas.width,h=this.canvas.height,pixels=w*h,zoom=w/(cam.right-cam.left)
  if(!this.image){this.image=this.ctx.createImageData(w,h);this.depth=new Float32Array(pixels)}
  else this.image.data.fill(0)
  this.depth.fill(-Infinity)
  scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
  const group=scene.children[0],objs=group.children.filter(o=>o.visible&&o.renderOrder>=0)
  objs.sort((a,b)=>(Number(a.material.transparent)-Number(b.material.transparent))||a.renderOrder-b.renderOrder)
  const len=objs.reduce((v,o)=>Math.max(v,o.geometry.attributes.position.count),0)*STRIDE
  if(!this.v||this.v.length<len)this.v=new Float32Array(len)
  let n=0
  for(const mesh of objs){
   this.matrix.multiplyMatrices(cam.matrixWorldInverse,mesh.matrixWorld)
   vertices(mesh,cam,this.matrix,this.v,w,h,zoom)
   n+=triangles(mesh,this.v,this.depth,this.image.data,w,h)
  }
  this.info.memory.geometries=objs.length;this.info.render.triangles=n
  this.ctx.putImageData(this.image,0,0)
  const obj=group.children.find(m=>m.renderOrder===-50&&m.visible)
  if(obj)floor(this.ctx,obj,cam,w,h,zoom)
 }
}
window.PuddingCanvas=SoftRenderer
})()
