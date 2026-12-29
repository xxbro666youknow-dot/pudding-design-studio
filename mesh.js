'use strict';
// Exact decoder for the site's local triangle streams. Output keeps the original
// xyz, normal, face order, winding, and first-use indices, including split vertices.
const unpackGeometry = (() => {
  const CRC = new Uint32Array(256)
  for (let i=0; i<256; ++i) {
    let x=i
    for (let j=0; j<8; ++j) x=(x>>>1)^((x&1)?0xedb88320:0)
    CRC[i]=x
  }
  function checksum(bytes) {
    let c=0xffffffff
    for (let i=0; i<bytes.length; ++i) c=CRC[(c^bytes[i])&255]^(c>>>8)
    return (~c)>>>0
  }
  class Reader {
    constructor(bytes) {
      this.bytes=bytes
      this.ctx=new Uint16Array(16384)
      this.range=0xffffffff
      this.low=0
      this.i=0
      for(let k=0;k<5;k++) this.low=(this.low*256+bytes[this.i++])>>>0
    }
    bit(context) {
      const j=context*2,n0=this.ctx[j]+1,n1=this.ctx[j+1]+1
      const mid=Math.floor(this.range*n0/(n0+n1)),b=+(this.low>=mid)
      if(b){this.range-=mid;this.low-=mid}
      else this.range=mid
      if(n0+n1>=256){this.ctx[j]=n0>>1;this.ctx[j+1]=n1>>1}
      this.ctx[j+b]++
      while(this.range<0x1000000) {
        if(this.i>=this.bytes.length)throw Error('incomplete mesh')
        this.range*=256
        this.low=(this.low*256+this.bytes[this.i++])>>>0
      }
      return b
    }
    uint(context) {
      let n=0,j=context*64
      while(this.bit(j+n))if(++n>30)throw Error('invalid mesh symbol')
      let v=1
      for(let k=0;k<n;k++)v=(v<<1)|this.bit(j+32+k)
      return v-1
    }
    int(context) {
      let a=this.uint(context)
      return a?(this.bit(context*64+63)?-a:a):0
    }
  }
  function split3(n){
   let x=Math.min(n|0,1023)
   x=(x|(x<<16))&0x030000ff
   x=(x|(x<<8))&0x0300f00f
   x=(x|(x<<4))&0x030c30c3
   x=(x|(x<<2))&0x09249249
   return x
  }
  function orderFaces(P,I,v,f) {
   let x=65536,y=x,z=x,X=-65536,Y=X,Z=X
   for(let i=0;i<v*3;i+=3){
     x=Math.min(x,P[i]);y=Math.min(y,P[i+1]);z=Math.min(z,P[i+2])
     X=Math.max(X,P[i]);Y=Math.max(Y,P[i+1]);Z=Math.max(Z,P[i+2])
   }
   let sx=1024/(3*(X-x)||1),sy=1024/(3*(Y-y)||1),sz=1024/(3*(Z-z)||1)
   let sort=new Float64Array(f)
   for(let i=0;i<f;i++){
     let a=I[i*3]*3,b=I[i*3+1]*3,c=I[i*3+2]*3
     let u=split3((P[a]+P[b]+P[c]-x*3)*sx),w=split3((P[a+1]+P[b+1]+P[c+1]-y*3)*sy),q=split3((P[a+2]+P[b+2]+P[c+2]-z*3)*sz)
     sort[i]=(4*u+2*w+q)*f+i
   }
   sort.sort()
   return sort
  }
  function readPart(rc,mesh,{v,f,start}) {
    const V=new Int16Array(mesh,start,v*3)
    const N=new Int16Array(mesh,start+v*6,v*3)
    const I=new (v>=65536?Uint32Array:Uint16Array)(mesh,start+v*12,f*3)
    const P=new Int16Array(v*3),Q=new Int16Array(v*3),F=new Uint32Array(f*3)
    const next=new Int32Array(v).fill(-1),prev=new Int32Array(v).fill(-1),degree=new Uint16Array(v)
    const queue=new Int32Array(f*9+9)
    let head=0,tail=0,used=0,done=0
    function add(a,b,d){
      queue[tail++]=a;queue[tail++]=b;queue[tail++]=d
      if(next[b]===a)next[b]=-1;else next[a]=b
      if(prev[a]===b)prev[a]=-1;else prev[b]=a
    }
    function newVertex(a,b,d,ctx) {
      if(used>=v)throw Error('vertex overflow')
      const idx=used++,s=idx*3
      let axis=0,max=-1,p0=0,p1=0,p2=0
      for(let k=0;k<3;k++){
        const pos=a<0?0:d<0?P[a*3+k]:P[a*3+k]+P[b*3+k]-P[d*3+k]
        P[s+k]=pos+rc.int(25+ctx*3+k)
        const pred=a<0?0:d<0?Q[a*3+k]:Q[a*3+k]+Q[b*3+k]-Q[d*3+k]
        if(Math.abs(pred)>max){axis=k;max=Math.abs(pred)}
        if(k===0)p0=pred;else if(k===1)p1=pred;else p2=pred
      }
      // Encode two components and an exact correction to the third.
      let norm=32766*32766
      for(let t=1;t<3;t++) {
        const k=(axis+t)%3,pred=k===0?p0:k===1?p1:p2
        Q[s+k]=pred+rc.int(60+ctx*3+k)
        norm-=Q[s+k]*Q[s+k]
      }
      const c=axis===0?p0:axis===1?p1:p2
      Q[s+axis]=Math.round(Math.sqrt(Math.max(0,norm)))*(c<0?-1:1)+rc.int(80+ctx)
      return idx
    }
    function seed() {
      if(rc.bit(0))return newVertex(used-1,-1,-1,0)
      const j=used-1-rc.uint(3)
      if(j<0)throw Error('invalid component')
      return j
    }
    while(done<f) {
      if(head===tail) {
        const a=seed(),b=seed(),c=seed()
        F[3*done]=a;F[3*done+1]=b;F[3*done+2]=c;done++
        degree[a]++;degree[b]++;degree[c]++
        add(b,a,c);add(c,b,a);add(a,c,b)
        continue
      }
      const a=queue[head++],b=queue[head++],d=queue[head++]
      const l=prev[a],r=next[b],ct=+(next[a]===b)+2*(prev[b]===a)
      const da=Math.min(7,degree[a]),db=Math.min(7,degree[b])
      if(!rc.bit(20+ct*64+da*8+db))continue
      let c
      if(rc.bit(300+da*8+db))c=newVertex(a,b,d,1)
      else if(l>=0&&rc.bit(400+da*8+db))c=l
      else if(r>=0&&rc.bit(500+da*8+db))c=r
      else c=a+rc.int(10)
      if(c<0||c>=used)throw Error('invalid vertex')
      const rot=rc.bit(600)?1+rc.bit(601):0
      F[done*3+rot]=a;F[done*3+(rot+1)%3]=b;F[done*3+(rot+2)%3]=c
      done++
      degree[a]++;degree[b]++;degree[c]++
      add(a,c,b);add(c,b,a)
    }
    if(used!==v)throw Error('incomplete vertices')
    // Centroid rank is only a predictor. Restore the actual submitted triangle
    // sequence and the exact vertex indices before returning to the renderer.
    const sorted=orderFaces(P,F,v,f),first=new Int32Array(v).fill(-1)
    let last=0,k=0
    for(let i=0;i<f;i++){
      last=rc.int(15+Math.min(6,32-Math.clz32(Math.abs(last))))
      const j=i+last
      if(j<0||j>=f)throw Error('invalid face')
      const z=(sorted[j]%f)*3
      for(let n=0;n<3;n++){
        const a=F[z+n]
        if(first[a]<0){
          for(let t=0;t<3;t++){V[k*3+t]=P[a*3+t];N[k*3+t]=Q[a*3+t]}
          first[a]=k++
        }
        I[i*3+n]=first[a]
      }
    }
    if(k!==v)throw Error('invalid reconstruction')
  }
  return function(buf,parts) {
    const head=new DataView(buf)
    let expected=0
    for(const {v,f,start} of parts){
      if(!Number.isInteger(v)||!Number.isInteger(f)||v<1||f<1||start!==expected)
        throw Error('invalid part')
      expected+=v*12+f*(v>=65536?12:6)
    }
    if(!expected||expected>=27000000||buf.byteLength<25||
       head.getUint32(4,true)!==expected||head.getUint32(8,true)!==buf.byteLength)
      throw Error('wrong mesh size')
    const body=new Uint8Array(buf,20)
    if(checksum(body)!==head.getUint32(12,true))throw Error('corrupt mesh')
    const rc=new Reader(body),mesh=new ArrayBuffer(expected)
    for(const part of parts)readPart(rc,mesh,part)
    if(rc.i!==body.length||checksum(new Uint8Array(mesh))!==head.getUint32(16,true))
      throw Error('mesh checksum failed')
    return mesh
  }
})()

async function unpack(buf,parts) {
  if(buf.byteLength>=4&&new DataView(buf).getUint32(0,true)===0x314d4750)
    return unpackGeometry(buf,parts)
  const magic=new Uint8Array(buf,0,2)
  const expected=parts.reduce((a,p)=>Math.max(a,p.start+p.v*12+p.f*(p.v>=65536?12:6)),0)
  if(!(expected>0&&expected<27000000)) throw Error('mesh length')
  let mesh=buf
  if(magic[0]===31 && magic[1]===139) {
    if(new DataView(buf).getUint32(buf.byteLength-4,true)!==expected)throw Error('wrong size')
    if(typeof DecompressionStream==='function'){
      const bytes=new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))
      mesh=await new Response(bytes).arrayBuffer()
    }else{
      if(!self.pako){
        if(typeof importScripts==='function')importScripts('inflate.js')
        else await new Promise((yes,no)=>{const s=document.createElement('script');s.src='inflate.js';s.onload=yes;s.onerror=no;document.head.appendChild(s)})
      }
      const arr=self.pako.inflate(new Uint8Array(buf))
      mesh=arr.buffer.slice(arr.byteOffset,arr.byteOffset+arr.byteLength)
    }
  }
  if(mesh.byteLength!==expected)throw Error('incomplete model')
  for(const p of parts){
    const V=new Uint16Array(mesh,p.start,6*p.v),I=new (p.v<65536?Uint16Array:Uint32Array)(mesh,p.start+p.v*12,p.f*3)
    for(let i=3;i<V.length;i++)V[i]+=V[i-3]
    for(let i=1;i<I.length;i++)I[i]+=I[i-1]
  }
  return mesh
}
if(typeof document==='undefined')self.onmessage=async({data:{uid,buf,parts}})=>{
  try{const mesh=await unpack(buf,parts);self.postMessage({uid,mesh},[mesh])}
  catch(e){self.postMessage({uid,error:e.message})}
}
