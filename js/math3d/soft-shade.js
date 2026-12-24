/* See the math, step 5: soft shadows. Sends rays from every point through a coarse copy of the shape and counts how many get out, for both
   sides of the surface, then does the same for the floor under it. A generator, so the window can do a few milliseconds per frame. */
function* m3Shade(M,floorW){
  const n=44,vox=new Uint8Array(n*n*n),{P,N,I}=M,cnt=P.length/3,ix=t=>Math.floor((t*.5+.5)*n);
  for(let i=0;i<cnt;i++){const a=ix(P[i*3]),b=ix(P[i*3+1]),c=ix(P[i*3+2]);if(Math.abs(P[i*3+2])<=M.T&&a>=0&&b>=0&&c>=0&&a<n&&b<n&&c<n)vox[(c*n+b)*n+a]=1}
  const D=[];for(let i=0;i<22;i++){const z=1-(2*i+1)/22,r=Math.sqrt(1-z*z),a=i*2.39996;D.push([r*Math.cos(a),r*Math.sin(a),z])}
  const s=2/n,far=18;
  /* 0 = open sky, 1 = blocked right away; things further off block less */
  const hit=(x,y,z,d)=>{for(let t=1;t<far;t++){x+=d[0]*s;y+=d[1]*s;z+=d[2]*s;const a=ix(x),b=ix(y),c=ix(z);if(a<0||b<0||c<0||a>=n||b>=n||c>=n){if(Math.abs(x)>1.9||Math.abs(y)>1.9||z>1||z<-1.9)return 0;continue}if(vox[(c*n+b)*n+a])return 1-t/far}return 0};
  let ao=new Float32Array(cnt*2);
  for(let i=0;i<cnt;i++){if(i%400===0)yield;const nx=N[i*3],ny=N[i*3+1],nz=N[i*3+2],o=2.1*s;let f=0,fw=0,b=0,bw=0;
    for(const d of D){const c=nx*d[0]+ny*d[1]+nz*d[2],g=c>0?1:-1,w=Math.abs(c);if(w<.12)continue;const v=w*hit(P[i*3]+nx*o*g,P[i*3+1]+ny*o*g,P[i*3+2]+nz*o*g,d);if(c>0){f+=v;fw+=w}else{b+=v;bw+=w}}
    ao[i*2]=1-f/(fw||1);ao[i*2+1]=1-b/(bw||1)}
  for(let pass=0;pass<3;pass++){yield;const A=ao.slice(),W=new Float32Array(cnt).fill(1);for(let t=0;t<I.length;t+=3)for(let e=0;e<3;e++){const p=I[t+e],q=I[t+(e+1)%3];A[p*2]+=ao[q*2];A[p*2+1]+=ao[q*2+1];A[q*2]+=ao[p*2];A[q*2+1]+=ao[p*2+1];W[p]++;W[q]++}for(let i=0;i<cnt;i++){A[i*2]/=W[i];A[i*2+1]/=W[i]}ao=A}
  const m=64,fl=new Uint8Array(m*m);
  for(let j=0,i=0;j<m;j++){if(j%4===0)yield;for(let a=0;a<m;a++,i++){let v=0,w=0;for(const d of D)if(d[2]>.1){w+=d[2];v+=d[2]*hit((a/(m-1)*2-1)*2,(j/(m-1)*2-1)*2,floorW,d)}fl[i]=Math.round(255*(1-v/w))}}
  return {ao,floor:fl,m}}
