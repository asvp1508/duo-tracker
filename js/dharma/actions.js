function kqSetW(w,fn){change(()=>{const K=kqMe();K.wk[w]=Object.assign({},K.wk[w]);fn(K.wk[w],K)})}
function kqDraft(el){const box=el.closest("[data-kqbox]"),d=box.dataset.kqbox;if(!ui.kq||ui.kq.d!==d){const x=kqOf(S).n[d];ui.kq={d,...(x||{}),today:box.dataset.mode==="today"}}const ln=box.querySelector("[data-kqline]");if(ln)ui.kq.line=ln.value;return ui.kq}
Object.assign(ACT,{
  kqS:(n,el)=>{kqDraft(el).s=+n;kqRedraw(el)},
  kqG:(g,el)=>{kqDraft(el).g=g;kqRedraw(el)},
  kqH:(h,el)=>{const v=kqDraft(el);v.h=v.h===+h?undefined:+h;kqRedraw(el)},
  kqT:(h,el)=>{const v=kqDraft(el);v.t=v.t===+h?undefined:+h;kqRedraw(el)},
  kqPick:(id,el)=>{const [d,i,o]=String(id).split("|"),sn=kqSeason(),WK=kqIsWk(d),tr=WK?kqTrOn(d):kqTrOf(sn.day);if(d!==today()||!(+o>=0&&+o<3))return;const K=kqMe(),cur=K.tr[d]&&K.tr[d].t===tr.id?K.tr[d].a||{}:{};if(cur[i]!=null)return;
    if(WK&&(+i>=Math.min(kqWD(d),6)||kqWAns(K,kqWeekOf(d),tr.id)[i]!=null))return;
    const n=Object.keys(cur).length;burst(el);ui.kqSit={d,tr:tr.id,i:+i};change(()=>{const K=kqMe();K.tr={...K.tr,[d]:{t:tr.id,a:{...cur,[i]:+o},at:Date.now()}}},n<3?"Answered · +5":"Answered")},
  kqMoreSit:(_,el)=>{if(kqIsWk()){const t=today(),w=kqWeekOf(t),tr=kqTrOn(t),a=kqWAns(kqOf(S),w,tr.id),nx=[...Array(Math.min(kqWD(t),6)).keys()].find(i=>a[i]==null);if(nx==null)return;ui.kqSit={d:t,tr:tr.id,i:nx};render();return}
    const t=today(),sn=kqSeason(),tr=kqTrOf(sn.day),K=kqOf(S),a=K.tr[t]&&K.tr[t].t===tr.id?K.tr[t].a||{}:{},seq=[...Array(6)].map((_,k)=>(kqSitStart(sn)+k)%6),nx=seq.find(i=>a[i]==null);if(nx==null)return;ui.kqSit={d:t,tr:tr.id,i:nx};render()},
  kqViewTr:i=>{ui.kqView=kqIsWk()?(KQ_TR[+i]&&KQ_TR[+i].id===kqTrOn(today()).id||ui.kqView===+i?null:+i):+i===kqSeason().day-1?null:+i;render();const el=document.querySelector(".kqtr");if(el)el.scrollIntoView({behavior:"smooth",block:"start"})},
  kqViewX:()=>{ui.kqView=null;render()},
  kqPickNext:(id,el)=>{if(!kqTrById(id))return;burst(el);ui.kqView=null;change(()=>{kqMe().wt[addDays(kqWeekOf(today()),7)]=id},"Next week: "+kqTrById(id).n)},
  kqPickNow:(id,el)=>{const K=kqOf(S),t=today(),w=kqWeekOf(t);if(!kqTrById(id)||kqWD(t)>2||Object.keys(kqWAns(K,w,kqTrOn(t).id)).length)return;ui.kqView=null;ui.kqSit=null;change(()=>{kqMe().wt[w]=id},"This week: "+kqTrById(id).n)},
  kqActE:()=>{ui.kqAct=!ui.kqAct;render()},
  kqCk:id=>{const [d,k]=String(id).split("|");if(!KQ_CK[k])return;ui.kqCk={d,k};ui.kqCallE=d;render()},
  kqCallE:d=>{ui.kqCallE=d;ui.kqCk=null;render()},
  kqCallX:()=>{ui.kqCallE=null;ui.kqCk=null;render()},
  kqKept:(id,el)=>{const [d,v]=String(id).split("|"),c=kqOf(S).call[d];if(!c||c.k!=="word"||c.kept===0||c.kept===1||d>today())return;burst(el);change(()=>{const K=kqMe();K.call={...K.call,[d]:{...c,kept:+v?1:0,ka:Date.now()}}},"Answered · +5")},
  kqBD:(_,el)=>{const v=kqDraft(el);v.bd=!v.bd;kqRedraw(el)},
  kqEdit:d=>{const x=kqOf(S).n[d];ui.kq={d,...(x||{}),today:tab==="today"};render()},
  kqCancel:()=>{ui.kq=null;render()},
  kqSkip:d=>{ui.kq=null;change(()=>{kqMe().skip=d})},
  kqFill:(txt,el)=>{const f=el.closest("form")||el.closest(".kqfield")?.querySelector("form"),inp=f&&f.querySelector("input[name=rule],input[name=area],input[name=r],input[name=act]");if(!inp)return;inp.value=txt;if(el.dataset.h){const r=f.querySelector(`input[name=h][value="${el.dataset.h}"]`);if(r)r.checked=true}inp.focus()},
  kqArea:()=>{ui.kqArea=!ui.kqArea;render()},kqNext:()=>{ui.kqNext=!ui.kqNext;render()},kqReinsE:()=>{ui.kqReins=!ui.kqReins;render()},kqBetE:()=>{ui.kqBet=!ui.kqBet;render()},
  kqSelf:()=>{ui.kqSelf=true;render()},kqGiveE:()=>{ui.kqGive=!ui.kqGive;render()},kqDebE:()=>{ui.kqDeb=true;render()},
  kqPause:()=>change(()=>{kqMe().pause={start:Date.now()}}),
  kqPauseX:()=>change(()=>{kqMe().pause=null},"Stopped. No harm done."),
  kqPauseLog:(_,el)=>{burst(el);change(()=>{const K=kqMe(),t=today();K.pz[t]=(+K.pz[t]||0)+1},"Pause logged")},
  kqBetDone:(_,el)=>{burst(el);change(()=>{const K=kqMe(),t=today();if(K.bet[t])K.bet[t]={...K.bet[t],done:Date.now()}},"Effort bet done · +10")},
  kqVerify:(d,el)=>{burst(el,true);change(()=>{kqMe().ver[d]=Date.now()},"Verified · +5 each")},
  kqSteady:(d,el)=>{burst(el,true);change(()=>{kqMe().steady[d]=Date.now()},"Horse steadied · +5")},
  kqBoss:(_,el)=>{burst(el,true);change(()=>{kqMe().boss[kqWeekOf(today())]=Date.now()},"Boss challenge done · +10")},
  kqCall:(q,el)=>{const b=kqBud();if(!b)return;const K=kqMe();if(K.calls.filter(c=>c.to===b&&dayOf(c.at)===today()).length>=3)return;burst(el);
    change(()=>{K.calls=[...K.calls,{id:uid(),to:b,q,at:Date.now()}].slice(-30);S.nudges=[...S.nudges,{to:b,text:"🐎 Pulled the reins: "+q+" (Dharma tab)",at:Date.now()}].slice(-20)},"Sent to "+firstName(b)+". No clock on it.")},
  kqNudge:(id,el)=>{const L=kqLastReport(kqOf(buddies[id]))||"none";burst(el);change(()=>{S.nudges=[...S.nudges,{to:id,text:"🪷 Your chariot's waiting. No catching up needed, just tonight's check-in.",at:Date.now()}].slice(-20);kqMe().nudged[id]=L});toast("Nudge sent to "+firstName(id))}
});
Object.assign(FORMS,{
  kqNight:f=>{const v=ui.kq&&ui.kq.d===f.d?ui.kq:null;if(!v||!v.s||!v.g)return;const d=f.d,line=String(f.line||"").trim().slice(0,160),was=!!kqOf(S).n[d];
    const el=document.querySelector(`[data-kqbox="${d}"] button.go`);if(el)burst(el,true);
    change(()=>{const K=kqMe();K.n[d]={s:v.s,g:v.g,...(v.h===0||v.h===1?{h:v.h}:{}),...(v.t===0||v.t===1?{t:v.t}:{}),...(line?{line}:{}),at:Date.now()};if(v.bd&&K.bet[d])K.bet[d]={...K.bet[d],done:Date.now()}});ui.kq=null;
    const K=kqOf(S),st=kqStreakAt(K,d),bonus=(K.n[d].h===1?5*kqMult(st)*kqRnX(d):0)+(v.bd?10:0)+(K.n[d].t===1?10:0);if(!was)toast(kqIsWk(d)?"Saved to your journal":`Checked in · +${10+bonus}${st>1?` · 🔥 ${st} nights`:""}`);render()},
  kqCallF:f=>{const t=today(),h=new Date().getHours(),early=h>=dayStartH()&&h<12,d=f.d;if(!((d===t&&early)||(d===addDays(t,1)&&!early))||!KQ_CK[f.k])return;
    let v=String(f.v||"").trim();if(f.k==="study"||f.k==="todo"){v=Math.round(+v);if(!(v>0))return}else if(f.k==="bed"){if(kqBm(v)==null)return}else if(f.k==="word"){v=v.slice(0,100);if(!v)return}else v=1;
    const was=!!kqOf(S).call[d];ui.kqCallE=null;ui.kqCk=null;change(()=>{const K=kqMe();K.call={...K.call,[d]:{k:f.k,v,...(f.k==="study"&&f.sub&&subjOf(S,f.sub)?{sub:f.sub}:{}),at:Date.now()}}},was?"Call changed":f.k==="word"?"Called. Tonight you just say if you kept it.":"Called. The app checks it against your logs.")},
  kqAct:f=>{ui.kqAct=false;kqSetW(kqWeekOf(today()),W=>{W.act=String(f.act||"").trim().slice(0,120)})},
  kqArea:f=>{ui.kqArea=false;kqSetW(kqWeekOf(today()),W=>{W.area=f.area.trim().slice(0,80);if(!W.aAt)W.aAt=Date.now()})},
  kqNext:f=>{ui.kqNext=false;kqSetW(addDays(kqWeekOf(today()),7),W=>{W.area=f.area.trim().slice(0,80)})},
  kqReins:f=>{ui.kqReins=false;kqSetW(kqWeekOf(today()),W=>{W.reins=String(f.r||"").trim().slice(0,60);W.horse=KQ_H.some(h=>h[0]===f.h)?f.h:""})},
  kqBet:f=>{ui.kqBet=false;change(()=>{const K=kqMe(),t=today();K.bet[t]={t:String(f.t||"").trim().slice(0,100),...(K.bet[t]&&K.bet[t].done?{done:K.bet[t].done}:{})}},"Bet placed. "+(kqBud()?firstName(kqBud())+" verifies it.":""))},
  kqSelf:f=>{ui.kqSelf=false;kqSetW(kqWeekOf(today()),W=>{W.self={p:KQ_P[f.p]?f.p:"nk",rule:f.rule.trim().slice(0,140),at:Date.now()}})},
  kqGive:f=>{ui.kqGive=false;kqSetW(kqWeekOf(today()),W=>{W.give={p:KQ_P[f.p]?f.p:"nk",rule:f.rule.trim().slice(0,140),at:Date.now()}});toast("Rule sent to "+firstName(kqBud()))},
  kqGiveN:f=>{ui.kqGive=false;kqSetW(addDays(kqWeekOf(today()),7),W=>{W.give={p:KQ_P[f.p]?f.p:"nk",rule:f.rule.trim().slice(0,140),at:Date.now()}});toast("Rule set for next week")},
  kqDeb:f=>{ui.kqDeb=false;kqSetW(/^\d{4}-\d\d-\d\d$/.test(f.w)?f.w:kqWeekOf(today()),W=>{W.deb={f:String(f.f||"").trim().slice(0,600),held:["steady","wobbled","lost"].includes(f.held)?f.held:"",at:Date.now()}})},
  kqAns:f=>{const line=String(f.line||"").trim().slice(0,160);if(!line)return;change(()=>{kqMe().ans[f.id]={line,at:Date.now()}},"Sent · +5")}
});
document.addEventListener("input",e=>{if(e.target.dataset&&"kqline" in e.target.dataset&&ui.kq)ui.kq.line=e.target.value});
document.addEventListener("change",e=>{if(e.target.dataset&&"kqp" in e.target.dataset){const ex=e.target.closest("form").querySelector("[data-kqex]");if(ex)ex.innerHTML=kqEx(e.target.value)}});
setInterval(()=>{const K=S.kq;if(!K||!K.pause||!me)return;const left=KQ_PAUSE-(Date.now()-K.pause.start),el=document.getElementById("kqPz");if(el)el.textContent=focusClock(Math.max(0,left));
  if(left<=0){const t=today(),n=+(K.pz||{})[t]||0;change(()=>{const k=kqMe();k.pause=null;k.pz[t]=n+1},"Ten minutes. You held it.")}},1000);

document.addEventListener("click",e=>{if(ui.callOpen&&!e.target.closest(".callwrap")){ui.callOpen="";render()}});
