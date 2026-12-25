/* Control Duo: what shape is this hand making? Points are numbered by Google's model: 0 wrist, 4 thumb tip, 8 index tip, 12, 16, 20. */
const hgD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
/* how big the hand looks: grows as it comes closer, and barely changes when it turns or closes */
const hgSize=P=>Math.max(hgD(P[0],P[9]),hgD(P[0],P[5]),hgD(P[5],P[17])*1.35,.02);
const hgOut=(P,tip,mid)=>hgD(P[tip],P[0])>hgD(P[mid],P[0])*1.15;
function hgShape(P,wasPinch){
  const s=hgSize(P),up=[[8,6],[12,10],[16,14],[20,18]].filter(([t,m])=>hgOut(P,t,m)).length,gap=hgD(P[4],P[8])/s;
  /* in a fist the thumb also touches the index finger, but its tip is tucked in near the wrist */
  /* that only matters for starting one: tilt your hand along a curve and the tips look close to the wrist mid-pinch too */
  const pinch=wasPinch?gap<.6:gap<.3&&hgD(P[8],P[0])>s*1.02;
  const thumb=hgD(P[4],P[17])>hgD(P[2],P[17])*1.08,facing=hgD(P[5],P[17])>s*.48;
  return {s,gap,pinch,flat:up>=3&&!pinch,palm:up===4&&thumb&&facing&&!pinch&&gap>.6&&P[12].y<P[0].y-s,
    x:(P[4].x+P[8].x)/2,y:(P[4].y+P[8].y)/2,cx:P[9].x,cy:P[9].y,roll:Math.atan2(P[9].y-P[0].y,P[9].x-P[0].x)}}
