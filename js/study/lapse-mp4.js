/* ---------- study timelapse: the .mp4 file ----------
   Wraps encoded pictures in an MP4 container (one silent video track, steady frame rate), so the clip plays anywhere.
   S4 = {w,h,fps,vp9,desc: decoder setup bytes, frames:[{d: Uint8Array, key, i: place in the video}]} in encoded order. */
const m4u=(n,...v)=>{const b=new Uint8Array(n*v.length);v.forEach((x,i)=>{for(let k=0;k<n;k++)b[i*n+k]=Math.floor(x/2**(8*(n-1-k)))&255});return b};
const m4cat=L=>{const o=new Uint8Array(L.reduce((a,x)=>a+x.length,0));let p=0;for(const x of L){o.set(x,p);p+=x.length}return o};
const m4s=s=>new TextEncoder().encode(s);
const m4box=(t,...L)=>{const b=m4cat(L);return m4cat([m4u(4,b.length+8),m4s(t),b])};
const m4full=(t,ver,flags,...L)=>m4box(t,m4u(4,ver*2**24+flags),...L);
const M4MAT=m4u(4,65536,0,0,0,65536,0,0,0,1073741824);
function m4entry(V){const conf=V.vp9?m4full("vpcC",1,0,m4u(1,0,31,0x82,1,1,1),m4u(2,0)):m4box("avcC",V.desc);
  return m4box(V.vp9?"vp09":"avc1",m4u(2,0,0,0,1),m4u(4,0,0,0,0),m4u(2,V.w,V.h),m4u(4,0x480000,0x480000,0),m4u(2,1),new Uint8Array(32),m4u(2,0x18,0xffff),conf)}
function m4moov(V,at){const F=V.frames,n=F.length,D=512,scale=V.fps*D,ms=Math.round(n/V.fps*1000);
  const keys=F.flatMap((f,i)=>f.key?[i+1]:[]),late=F.some((f,i)=>f.i!==i),neg=x=>x<0?x+2**32:x;
  const stbl=m4box("stbl",m4full("stsd",0,0,m4u(4,1),m4entry(V)),m4full("stts",0,0,m4u(4,1,n,D)),m4full("stss",0,0,m4u(4,keys.length,...keys)),
    /* only when an encoder hands pictures over out of order */
    ...(late?[m4full("ctts",1,0,m4u(4,n,...F.flatMap((f,i)=>[1,neg((f.i-i)*D)])))]:[]),
    m4full("stsc",0,0,m4u(4,1,1,n,1)),m4full("stsz",0,0,m4u(4,0,n,...F.map(f=>f.d.length))),m4full("stco",0,0,m4u(4,1,at)));
  const minf=m4box("minf",m4full("vmhd",0,1,m4u(2,0,0,0,0)),m4box("dinf",m4full("dref",0,0,m4u(4,1),m4full("url ",0,1))),stbl);
  const mdia=m4box("mdia",m4full("mdhd",0,0,m4u(4,0,0,scale,n*D),m4u(2,0x55c4,0)),m4full("hdlr",0,0,m4u(4,0),m4s("vide"),m4u(4,0,0,0),m4s("Duo\0")),minf);
  return m4box("moov",m4full("mvhd",0,0,m4u(4,0,0,1000,ms,65536),m4u(2,256,0),m4u(4,0,0),M4MAT,new Uint8Array(24),m4u(4,2)),
    m4box("trak",m4full("tkhd",0,3,m4u(4,0,0,1,0,ms,0,0),m4u(2,0,0,0,0),M4MAT,m4u(4,V.w*65536,V.h*65536)),mdia))}
/* the index goes first so it can start playing before it's fully loaded; its size doesn't depend on the offset in it */
function m4file(V){const top=m4box("ftyp",m4s("isom"),m4u(4,512),m4s("isomiso2mp41"),V.vp9?new Uint8Array(0):m4s("avc1")),at=top.length+m4moov(V,0).length+8;
  return new Blob([top,m4moov(V,at),m4box("mdat",m4cat(V.frames.map(f=>f.d)))],{type:"video/mp4"})}
