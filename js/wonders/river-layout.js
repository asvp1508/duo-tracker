/* Lantern river, where everything floats: the river is a calendar. Tonight is nearest, and each step away is one night further back,
   so a missed night is a gap of dark water. Also the camera, which glides along it. */
const RV_STEP=.95,RV_NEAR=5.6;
function rvPlace(L){const t=today(),day=d=>Math.max(0,Math.round((parseD(t)-parseD(d))/864e5));
  return L.map(l=>{const n=day(l.d),R=vxRand([...l.id].reduce((a,c)=>(a*31+c.charCodeAt(0))%2147483646,7)+1);R();const a=R(),b=R(),side=n%2?1:-1;
    const x=l.k===2?(a<.5?-1:1)*(1.55+b*1.9+n*.004):(Math.sin(n*.62+.5)*.95+side*(.35+a*.55))*(1+Math.min(n,60)*.055)+(l.k===1?-side*1.5:0);
    return {l,n,x,z:RV_NEAR+n*RV_STEP+(l.k===2?.45:l.k===1?.3:0)+(b-.5)*.2,s:l.k===2?.2:.6,yaw:a*1.5708,spin:(b<.5?-1:1)*(.03+.03*a),seed:R(),lit:1,go:1}}).sort((p,q)=>q.z-p.z)}
/* drag, wheel or arrow keys set it moving; it coasts to a stop. to() glides to a spot. */
function rvCamera(){const C={z:0,v:0,max:0,goal:null,
  push:d=>{C.goal=null;C.v+=d},to:z=>{C.goal=Math.max(0,Math.min(C.max,z));C.v=0},
  step(dt){if(C.goal!=null){C.z+=(C.goal-C.z)*(1-Math.exp(-dt*3.2));if(Math.abs(C.goal-C.z)<.004){C.z=C.goal;C.goal=null}}
    else{C.z+=C.v*dt;C.v*=Math.exp(-dt*2.6);if(C.z<0){C.z+=(0-C.z)*(1-Math.exp(-dt*9));C.v*=.8}if(C.z>C.max){C.z+=(C.max-C.z)*(1-Math.exp(-dt*9));C.v*=.8}}return C.z}};return C}
