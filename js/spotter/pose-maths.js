/* AI spotter: from the 33 body points the tracker finds to the few numbers a lift needs. No drawing, no camera, so it's easy to test.
   Points come in as x,y from 0 to 1; k = picture width / height, so angles come out true. */
const SPJ={shoulder:11,elbow:13,wrist:15,hip:23,knee:25,ankle:27}; /* left side; the right side is +1 */
const spAng=(a,b,c)=>{const u=Math.atan2(a.y-b.y,a.x-b.x)-Math.atan2(c.y-b.y,c.x-b.x);let d=Math.abs(u*180/Math.PI);return d>180?360-d:d};
const spDist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const spMid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const spSeen=(p,edge=.02)=>(p.visibility??1)>.5&&p.x>-edge&&p.x<1+edge&&p.y>-edge&&p.y<1+edge;
/* which joints this lift needs that the camera can't see, on the given side (0 left, 1 right) */
const spMissing=(L,mv,s)=>mv.see.filter(j=>!spSeen(L[SPJ[j]+s]));
/* the side the camera sees best; sticks with the current one unless the other is clearly better */
function spSide(L,mv,cur){const v=[0,1].map(s=>mv.see.reduce((t,j)=>t+(L[SPJ[j]+s].visibility??1),0)/mv.see.length);
  return cur==null?+(v[1]>v[0]):v[1-cur]>v[cur]+.15?1-cur:cur}
function spFeatures(raw,k,s,view){
  const P=raw.map(p=>({x:p.x*k,y:p.y})),J=(j,x)=>P[SPJ[j]+x],one=x=>({
    knee:spAng(J("hip",x),J("knee",x),J("ankle",x)),hip:spAng(J("shoulder",x),J("hip",x),J("knee",x)),
    elbow:spAng(J("shoulder",x),J("elbow",x),J("wrist",x)),raise:spAng(J("hip",x),J("shoulder",x),J("elbow",x))});
  const A=[one(0),one(1)],both=j=>(A[0][j]+A[1][j])/2,sh=spMid(P[11],P[12]),hp=spMid(P[23],P[24]),front=view==="front";
  const S0=front?sh:J("shoulder",s),H0=front?hp:J("hip",s),torso=Math.max(.02,spDist(S0,H0)),an=J("ankle",s);
  const wr=front?spMid(P[15],P[16]):J("wrist",s);
  /* sag: is the hip below the straight line from shoulder to ankle (push-ups)? */
  const t=(H0.x-S0.x)/((an.x-S0.x)||1e-6),sag=(H0.y-(S0.y+(an.y-S0.y)*t))/torso;
  return {knee:A[s].knee,hip:A[s].hip,elbow:front?both("elbow"):A[s].elbow,raise:front?both("raise"):A[s].raise,kneeMin:Math.min(A[0].knee,A[1].knee),
    tilt:Math.atan2(S0.x-H0.x,H0.y-S0.y)*180/Math.PI,lean:Math.abs(Math.atan2(S0.x-H0.x,H0.y-S0.y)*180/Math.PI),
    line:spAng(S0,H0,an),sag,reach:(S0.y-wr.y)/torso,uneven:Math.abs(P[15].y-P[16].y)/torso,
    wide:Math.abs(P[11].x-P[12].x)/torso,hx:H0.x,hy:H0.y,torso}}
