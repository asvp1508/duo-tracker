/* Turns letters into puffed-up balloon shapes: how far each spot is from the letter's edge decides how high it swells. */
const BALL_SET="0123456789:AD";
function balloonAtlas(gl){const S=176,n=BALL_SET.length,out=new Float32Array(S*S*n*2),W=S*n,[c,x]=paper2d(S,S);x.textAlign="center";x.textBaseline="alphabetic";x.lineJoin="round";x.fillStyle=x.strokeStyle="#fff";
  [...BALL_SET].forEach((g,i)=>{x.clearRect(0,0,S,S);x.font=`700 ${S*.8}px Fredoka, "Arial Rounded MT Bold", Arial, sans-serif`;x.lineWidth=S*.075;x.fillText(g,S/2,S*.79);x.strokeText(g,S/2,S*.79);const a=x.getImageData(0,0,S,S).data,d=new Float32Array(S*S);let mx=1;
    for(let j=0;j<S*S;j++)d[j]=a[j*4+3]>127?1e4:0;const m=(j,k,v)=>{if(d[k]+v<d[j])d[j]=d[k]+v};
    for(let y=1;y<S-1;y++)for(let X=1;X<S-1;X++){const j=y*S+X;m(j,j-1,1);m(j,j-S,1);m(j,j-S-1,1.414);m(j,j-S+1,1.414)}
    for(let y=S-2;y>0;y--)for(let X=S-2;X>0;X--){const j=y*S+X;m(j,j+1,1);m(j,j+S,1);m(j,j+S+1,1.414);m(j,j+S-1,1.414);if(d[j]>mx)mx=d[j]}
    let h=d.map(v=>{const q=1-Math.min(1,v/mx);return Math.sqrt(Math.max(0,1-q*q))});
    for(let pass=0;pass<3;pass++){const t=new Float32Array(S*S),R=3;for(const st of [1,S]){for(let y=R;y<S-R;y++)for(let X=R;X<S-R;X++){let s=0;for(let k=-R;k<=R;k++)s+=h[y*S+X+k*st];t[y*S+X]=s/(R*2+1)}h.set(t)}}
    for(let y=0;y<S;y++)for(let X=0;X<S;X++){const o=(y*W+i*S+X)*2;out[o]=h[y*S+X];out[o+1]=a[(y*S+X)*4+3]/255}});
  const t=tex(gl);gl.getExtension("OES_texture_float_linear");gl.texImage2D(gl.TEXTURE_2D,0,gl.RG16F,W,S,0,gl.RG,gl.FLOAT,out);return t}
