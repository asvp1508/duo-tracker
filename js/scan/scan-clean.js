/* ---------- page scanner: shadows out, paper white, ink dark ----------
   The page is cut into small tiles. In each one the lightest dots are paper, so together the tiles show how the light
   (and any shadow) falls over the page. Dividing by that leaves plain white paper with the writing on it. */
const SCN_LOOKS=[["clean","Clean"],["bw","Black & white"],["photo","Photo"]];
/* the light over the page, as a small grid of [r,g,b] */
function scnLight(im){const {data:D,width:W,height:H}=im,T=Math.max(8,Math.round(Math.max(W,H)/96)),gw=Math.ceil(W/T),gh=Math.ceil(H/T),E=8,bw=gw+E*2,bh=gh+E*2,cl=(v,n)=>v<0?0:v>=n?n-1:v;let G=new Float32Array(gw*gh*3);const h=new Uint16Array(256);
  for(let ty=0;ty<gh;ty++)for(let tx=0;tx<gw;tx++){h.fill(0);let n=0;const x0=tx*T,y0=ty*T,x1=Math.min(W,x0+T),y1=Math.min(H,y0+T),lum=i=>(D[i]*77+D[i+1]*150+D[i+2]*29)>>8;
    for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){h[lum((y*W+x)*4)]++;n++}
    let c=n*.3,v=255;while(v>0&&(c-=h[v])>0)v--;let r=0,g=0,b=0,k=0;
    for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){const i=(y*W+x)*4;if(lum(i)>=v){r+=D[i];g+=D[i+1];b+=D[i+2];k++}}
    const o=(ty*gw+tx)*3;k=k||1;G[o]=r/k;G[o+1]=g/k;G[o+2]=b/k}
  /* bridge tiles that are all ink (widen the light parts, then narrow them back), then smooth */
  /* the page is taken to go on past its edges, so a shadow over a corner still counts as a shadow */
  const big=new Float32Array(bw*bh*3);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)for(let c=0;c<3;c++)big[(y*bw+x)*3+c]=G[(cl(y-E,gh)*gw+cl(x-E,gw))*3+c];G=big;
  const pass=(R,f)=>{const N=new Float32Array(G.length);for(let y=0;y<bh;y++)for(let x=0;x<bw;x++)for(let c=0;c<3;c++){let a=null,n=0;
    for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i++){const X=cl(x+i,bw),Y=cl(y+j,bh),v=G[(Y*bw+X)*3+c];a=a==null?v:f(a,v);n++}
    N[(y*bw+x)*3+c]=f===add?a/n:a}G=N};
  const add=(a,b)=>a+b;pass(4,Math.max);pass(4,Math.min);pass(1,add);
  const fit=new Float32Array(gw*gh*3);for(let y=0;y<gh;y++)for(let x=0;x<gw*3;x++)fit[y*gw*3+x]=G[(y+E)*bw*3+E*3+x];G=fit;
  /* a big dark picture on the page is not a shadow: the light never drops below 45% of the brightest part */
  for(let c=0;c<3;c++){const S=[];for(let i=c;i<G.length;i+=3)S.push(G[i]);S.sort((a,b)=>a-b);const lo=Math.max(8,S[S.length*.9|0]*.45);for(let i=c;i<G.length;i+=3)if(G[i]<lo)G[i]=lo}
  return {G,gw,gh,T}}
/* changes the page in place */
function scnClean(im,look){if(look==="photo")return im;const {data:D,width:W,height:H}=im,{G,gw,gh,T}=scnLight(im),bw=look==="bw",L=new Uint8ClampedArray(1025);
  for(let i=0;i<=1024;i++){const v=i/1024*1.25;if(bw){const t=Math.min(1,Math.max(0,(v-.6)/.27));L[i]=255*t*t*(3-2*t)}else L[i]=255*Math.pow(Math.min(1,Math.max(0,(v-.1)/.8)),1.35)}
  const row=new Float32Array(gw*3),lim=v=>v>1024?1024:v|0;
  for(let y=0;y<H;y++){const gy=Math.min(gh-1,Math.max(0,(y+.5)/T-.5)),a=gy|0,b=Math.min(gh-1,a+1),f=gy-a;for(let i=0;i<gw*3;i++)row[i]=G[a*gw*3+i]*(1-f)+G[b*gw*3+i]*f;
    for(let x=0,i=y*W*4;x<W;x++,i+=4){let gx=(x+.5)/T-.5;gx=gx<0?0:gx>gw-1?gw-1:gx;const p=gx|0,q=p<gw-1?p+1:p,t=gx-p,k=p*3,m=q*3,S=819.2;
      const r=D[i]*S/(row[k]*(1-t)+row[m]*t),g=D[i+1]*S/(row[k+1]*(1-t)+row[m+1]*t),z=D[i+2]*S/(row[k+2]*(1-t)+row[m+2]*t);
      if(bw){D[i]=D[i+1]=D[i+2]=L[lim(r*.3+g*.59+z*.11)];continue}
      const R=L[lim(r)],E=L[lim(g)],B=L[lim(z)],l=R*.3+E*.59+B*.11;D[i]=l+(R-l)*1.25;D[i+1]=l+(E-l)*1.25;D[i+2]=l+(B-l)*1.25}}
  return im}
