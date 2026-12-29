'use strict';
function framer() {
  const cache = new WeakMap(), N = 4, S = N**3
  function prep(p) {
    let a=Infinity,b=a,c=a,d=-a,e=d,f=d
    for(let i=0;i<p.length;i+=3) {
      const x=p[i],y=p[i+1],z=p[i+2]
      a=Math.min(a,x); b=Math.min(b,y); c=Math.min(c,z)
      d=Math.max(d,x); e=Math.max(e,y); f=Math.max(f,z)
    }
    const D=N-1e-6, sx=D/(d-a||1),sy=D/(e-b||1),sz=D/(f-c||1)
    const box=new Float32Array(6*S), head=new Int32Array(S).fill(-1)
    const next=new Int32Array(p.length/3), count=new Int32Array(S)
    for(let i=0,n=0;i<p.length;i+=3,n++) {
      const x=p[i],y=p[i+1],z=p[i+2]
      const k=((x-a)*sx|0)+N*((y-b)*sy|0)+N*N*((z-c)*sz|0), j=6*k
      next[n]=head[k]; head[k]=i; count[k]++
      if(count[k]===1) {
        box[j]=box[j+3]=x; box[j+1]=box[j+4]=y; box[j+2]=box[j+5]=z
      } else {
        if(x<box[j])box[j]=x; if(x>box[j+3])box[j+3]=x
        if(y<box[j+1])box[j+1]=y; if(y>box[j+4])box[j+4]=y
        if(z<box[j+2])box[j+2]=z; if(z>box[j+5])box[j+5]=z
      }
    }
    cache.set(p,{box,head,next,count,scale:Math.max(-a,-b,-c,d,e,f)})
  }
  function frame(meshes,right,up,out,budget=8192) {
    let fallback=0
    for(let h=0;h<4;h+=2) {
      const [u,v,w]=h?up:right
      let lo=Infinity,hi=-Infinity,scale=0
      for(let pass=0;pass<2;pass++) for(const {p,m} of meshes) {
        const {box:B,head,next,count,scale:r}=cache.get(p)
        const dot=i=>u*m[i]+v*m[i+1]+w*m[i+2]
        const x=dot(0),y=dot(4),z=dot(8),t=dot(12)
        if(!pass) {
          for(let i=0;i<p.length;i+=3*Math.ceil(p.length/96)) {
            const s=x*p[i]+y*p[i+1]+z*p[i+2]+t
            if(s<lo)lo=s; if(s>hi)hi=s
          }
          continue
        }
        scale=Math.max(scale,r,Math.abs(m[12]),Math.abs(m[13]),Math.abs(m[14]))
        const a=x<0?3:0,b=y<0?4:1,c=z<0?5:2
        for(let k=0,j=0;k<S;k++,j+=6) {
          if(!count[k])continue
          const l=x*B[j+a]+y*B[j+b]+z*B[j+c]+t
          const g=x*B[j+3-a]+y*B[j+5-b]+z*B[j+7-c]+t
          if(l>=lo && g<=hi)continue
          if(count[k]>budget) {
            fallback++; if(l<lo)lo=l; if(g>hi)hi=g
            continue
          }
          budget-=count[k]
          for(let i=head[k];i>=0;i=next[i/3]) {
            const s=x*p[i]+y*p[i+1]+z*p[i+2]+t
            if(s<lo)lo=s; if(s>hi)hi=s
          }
        }
      }
      const pad=64*Number.EPSILON*scale
      out[h]=lo-pad; out[h+1]=hi+pad
    }
    return fallback
  }
  return {prep,frame}
}
