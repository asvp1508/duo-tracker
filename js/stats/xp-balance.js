/* ================= Dec 19 batch 6: Home Screen shortcuts, keyboard shortcuts, sleep dial, text size + contrast,
   welcome tour + what's new, XP balancing, night theme ================= */
/* ---------- XP balancing (from Dec 20 on; earlier days keep the XP they had) ----------
   Per day: study XP stops at 6 hours, skill XP at 6 check-ins, to-do XP at 10 to-dos, together bonus at 3 hours,
   and a to-do ticked within 10 minutes of adding it earns nothing (same rule as points). */
const XP_FROM="2026-12-20",XPCAP={studyMin:360,skills:6,todos:10,tgMin:180};
function xpExcess(X,d){let x=0;const w={a:d,b:d};
  const sm=Math.floor(timeIn(X,w,e=>e.cat==="Study")/6e4);if(sm>XPCAP.studyMin)x+=(sm-XPCAP.studyMin)*QXP.studyMin;
  const sk=(X.skills||[]).filter(s=>s.days&&s.days[d]).length;if(sk>XPCAP.skills)x+=(sk-XPCAP.skills)*QXP.skill;
  const td=(X.todos||[]).filter(t=>t.done&&t.doneOn===d),quick=td.filter(t=>t.at&&t.doneAt&&t.doneAt-t.at<10*6e4).length,rest=td.length-quick;x+=quick*QXP.todo;if(rest>XPCAP.todos)x+=(rest-XPCAP.todos)*QXP.todo;
  try{const tg=Math.floor(tgMs(X,w)/6e4);if(tg>XPCAP.tgMin)x+=tg-XPCAP.tgMin}catch(e){}return x}
function xpExcessAll(X){const t=today(X);let x=0;if(t<XP_FROM)return 0;for(let d=XP_FROM;d<=t;d=addDays(d,1))x+=xpExcess(X,d);return x}
const XPM=new WeakMap();
{const _t=xpTotal,_d=xpToday;
 xpTotal=X=>{if(!X)return 0;const k=today(X)+"|"+Math.floor(Date.now()/6e4)+"|"+(X.updated||0)+"|"+buddyIds().length,c=XPM.get(X);if(c&&c.k===k)return c.v;const v=Math.max(0,_t(X)-xpExcessAll(X));XPM.set(X,{k,v});return v};
 xpToday=X=>{const t=today(X);return Math.max(0,_d(X)-(t>=XP_FROM?xpExcess(X,t):0))}}
