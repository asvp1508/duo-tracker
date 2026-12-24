const FORMS={
  rlUnlock:async f=>{if(!rlHas()||Date.now()<rlUntil)return;const ok=await rlHash(String(f.code||""),RL.salt,RL.it)===RL.hash;
    if(ok){rlOpen=true;rlTries=0;rlErr="";lastAct=Date.now();render();presWrite();return}
    rlTries++;rlErr="That's not it.";if(rlTries>=5){rlUntil=Date.now()+Math.min(300,30*2**(rlTries-5))*1e3;setTimeout(()=>{if(!rlOpen)render()},rlUntil-Date.now()+50)}render();const i=document.querySelector('.rlform input');if(i)i.focus()},
  rlSet:async f=>{const a=String(f.a||""),b=String(f.b||"");if(rlHas()&&!rlFresh)return;if(a.length<4){rlErr="Use at least 4 characters.";return render()}if(a!==b){rlErr="Those two don't match.";return render()}
    await rlSave(a);rlFresh=false;rlOpen=true;rlTries=0;rlErr="";lastAct=Date.now();render();presWrite();toast("Passcode saved")},
  rlChange:async f=>{const a=String(f.a||""),b=String(f.b||"");if(!rlHas())return;if(Date.now()<rlUntil){rlErr="Too many tries. Wait a bit.";return render()}
    if(await rlHash(String(f.cur||""),RL.salt,RL.it)!==RL.hash){rlTries++;if(rlTries>=5)rlUntil=Date.now()+Math.min(300,30*2**(rlTries-5))*1e3;rlErr="Current passcode is wrong.";return render()}
    if(a.length<4){rlErr="Use at least 4 characters.";return render()}if(a!==b){rlErr="The new ones don't match.";return render()}
    await rlSave(a);rlTries=0;rlErr="";ui.rlChg=false;render();toast("Passcode changed")},
  care:f=>{const b=f.to,t=String(f.text||"").trim().slice(0,600),g=!!f.gentle;if(!buddies[b]||(!t&&!g))return toast("Write something first");if(f.morning)return t?moAdd(b,t,g):toast("Write something for the morning first");
    change(()=>{careAdd(b,t,g)},"Left for "+firstName(b)+". It's on their Today now")},
  chat:f=>{if(ui.chatEdit){if(chatEditSave(f.x||"")){const el=document.getElementById("chatIn");if(el){el.value="";chatGrow(el)}const r=document.getElementById("chatRe");if(r)r.innerHTML=""}return}let u=!!f.u;if(ui.pic&&ui.pic.busy)return toast("One sec, still getting the photo ready");const pic=ui.pic&&ui.pic.d?ui.pic:null;if(u){const bl=buddyIds().map(id=>[id,mgLock(buddies[id],id)]).filter(x=>x[1]);if(bl.length&&bl.every(([id,l])=>impUsed(id,l)>=IMP_MAX)){toast("You've used all "+IMP_MAX+" Important tags for this study session. Sent as a normal message.");u=false}}
    if(chatSend(f.x||"",{u,r:ui.reply,pic})){ui.pic=null;const ci=document.getElementById("chatImp");if(ci)ci.checked=false;if(u&&tab==="chat")setTimeout(render,0);typingSend(false);ui.chatDraft="";ui.reply=null;chatRePaint();const el=document.getElementById("chatIn");if(el){el.value="";chatGrow(el);el.focus()}}},
  editSubj:f=>{ui.editSubj="";change(()=>{const x=find("subjects",f.id);if(x){x.name=f.label.trim().slice(0,60)||x.name;x.color=f.color}},"Subject updated")},
  course:f=>change(()=>{const sub=S.subjects.find(s=>s.name.toLowerCase()===f.label.trim().toLowerCase());const c={id:uid(),name:f.label.trim(),subjectId:sub?sub.id:"",mode:f.mode,target:90,cats:f.mode==="weighted"?[]:[],items:[]};G().courses.push(c);ui.course=c.id}),
  cat:f=>change(()=>{const c=G().courses.find(x=>x.id===ui.course);c.cats.push({id:uid(),name:f.label.trim(),weight:+f.w||0})}),
  item:f=>change(()=>{const c=G().courses.find(x=>x.id===ui.course);c.items.push({id:uid(),name:f.label.trim(),catId:f.cat||"",max:+f.max||0,exp:f.exp===""?"":+f.exp,score:f.score===""?"":+f.score})}),
  target:f=>change(()=>{G().courses.find(x=>x.id===ui.course).target=+f.t||90}),
  subj:f=>change(()=>S.subjects.push({id:uid(),name:f.label.trim(),color:f.color})),
  evEdit:f=>{ui.evEdit="";change(()=>{const e=find("events",f.id);if(!e)return;e.ack=true;const t=f.title.trim()||e.title;if(e.src==="canvas"&&(t!==e.title||f.date!==e.date||(f.time||"")!==(e.time||"")))e.edited=true;let more=0;const ns=f.subjectId&&subj(f.subjectId)?f.subjectId:"";if(e.src==="canvas"&&e.course&&ns!==(e.subjectId||"")){if(!canvasMapped(e.course)){S.canvasMap[e.course]=ns;e.subjHand=false;more=canvasRetag(e.course)-1}else e.subjHand=ns!==canvasSubjFor(e.course)}
    e.title=t;if(f.date)e.date=f.date;e.time=f.time||"";e.type=["test","assignment","other"].includes(f.type)?f.type:e.type;e.subjectId=ns;if(more)setTimeout(()=>toast(`Saved. ${more} other ${e.course} item${more>1?"s":""} moved to ${ns?subj(ns).name:"no subject"} too`,true),50);e.w=WT[f.w]&&e.type!=="other"?f.w:"";e.remind=+f.remind;ui.calSel=e.date},"Saved")},
  event:f=>change(()=>{S.events.push({id:uid(),title:f.title.trim(),date:f.date,time:f.time,type:f.type,w:WT[f.w]&&f.type!=="other"?f.w:"",subjectId:f.subjectId,remind:+f.remind,done:false});ui.calSel=f.date;ui.calMonth=f.date.slice(0,7)},"Added to calendar"),
  colSchool:f=>change(()=>{const cur=!!f.curious;CO().schools.push({id:uid(),name:f.name.trim(),type:f.type,status:cur?"Curious":"Researching",plan:f.plan||"",deadline:f.deadline||"",aidDeadline:"",why:"",check:cur?[]:DEFAULT_CHECK.map(t=>({id:uid(),text:t,done:false}))});syncCollegeEvents()}),
  colCheckAll:f=>{const t=f.text.trim();if(!t)return;change(()=>colPicked(CO().schools.filter(s=>s.status!=="Curious")).forEach(s=>{s.check=s.check||[];if(!s.check.some(x=>ckKey(x.text)===ckKey(t)))s.check.push({id:uid(),text:t,done:false})}),"Step added")},
  colCheck:f=>change(()=>{const s=CO().schools.find(x=>x.id===f.sid);if(s){s.check=s.check||[];s.check.push({id:uid(),text:f.text.trim(),done:false})}}),
  colEssay:f=>change(()=>CO().essays.push({id:uid(),title:f.title.trim(),schoolId:f.schoolId||"",limit:f.limit||"",prompt:(f.prompt||"").trim(),link:/^https?:\/\//i.test(f.link||"")?f.link:"",words:"",status:"Not started"})),
  colRec:f=>change(()=>CO().recs.push({id:uid(),who:f.who.trim(),role:(f.role||"").trim(),asked:f.asked||"",status:f.asked?"Asked":"To ask"})),
  colTest:f=>change(()=>{CO().tests.push({id:uid(),test:f.test.trim(),date:f.date||"",target:(f.target||"").trim(),score:(f.score||"").trim()});syncCollegeEvents()}),
  colAidF:f=>change(()=>{CO().aid.push({id:uid(),label:f.label.trim(),date:f.date,done:false});syncCollegeEvents()}),
  colAct:f=>change(()=>CO().acts.push({id:uid(),kind:f.kind,name:f.name.trim(),role:(f.role||"").trim(),grades:(f.grades||"").trim(),hrs:f.hrs||"",desc:""})),
  colPlan:f=>change(()=>CO().plan.push({id:uid(),year:f.year,name:f.name.trim(),level:f.level})),
  canvasHelper:f=>{const u=String(f.url||"").trim();if(!helperOk(u))return toast("That doesn't look like the Web app URL. It should start with https://script.google.com/macros/s/ and end with /exec");change(()=>{S.canvasHelper=u;S.canvasLast=0});canvasImport(true)},
  todo:f=>{const ev=evOf(S,f.ev),text=(f.text||"").trim()||(ev?"Work on "+ev.title:"");if(!text)return;change(()=>S.todos.push({id:uid(),text:text.slice(0,200),due:f.due,subjectId:f.subjectId||(ev&&subj(ev.subjectId)?ev.subjectId:""),pri:!!f.pri,done:false,doneOn:"",at:Date.now(),ev:linkable(ev)?ev.id:""}))},
  todoEdit:f=>{ui.todoEdit="";change(()=>{const x=find("todos",f.id);if(!x)return;x.text=f.text.trim()||x.text;x.pri=!!f.pri;if("subjectId" in f)x.subjectId=f.subjectId||"";if("ev" in f){const ev=evOf(S,f.ev);x.ev=linkable(ev)?ev.id:"";if(ev&&!x.subjectId&&subj(ev.subjectId))x.subjectId=ev.subjectId}if(x.due!==f.due){todoMoveOff(x,f.due);if(f.due&&x.miss)x.miss=x.miss.filter(d=>d!==f.due);if(!f.due&&x.gid){S.gcalDel.push(x.gid);x.gid="";x.gsig=""}x.due=f.due}},"To-do updated")},
  food:f=>change(()=>{const name=f.label.trim().replace(/\s+/g," "),k=foodKey(name);if(S.foodHide&&S.foodHide.includes(k))S.foodHide=S.foodHide.filter(x=>x!==k);S.food.push({id:uid(),date:ui.foodDay,name,kcal:+f.kcal,p:+f.p||0,c:+f.c||0,f:+f.f||0,at:Date.now()})}),
  foodGoal:f=>change(()=>{S.foodGoal={kcal:+f.kcal||2000,p:+f.p||0};S.waterGoal=Math.max(1,+f.w||8)},"Targets saved"),
  set:f=>{ui.gymEx=f.ex.trim();ui.gymExPick=false;const x={id:uid(),date:f.date||today(),ex:f.ex.trim(),w:+f.w,r:+f.r},pt=PARTS[f.part]&&PARTS[f.part].some(e=>e.toLowerCase()===x.ex.toLowerCase())?f.part:partOf(x)||f.part||"";if(pt)x.part=pt;change(()=>S.sets.push(x),"Set logged")},
  move:f=>{if(!MOVES[f.kind]||!(+f.min>0))return;const m={id:uid(),date:f.date||today(),kind:f.kind,type:String(f.type||"").slice(0,40),min:Math.min(600,Math.round(+f.min))};if(+f.dist>0)m.dist=+(+f.dist).toFixed(2);if(f.int)m.int=f.int;change(()=>{S.moves=movesOf(S).concat(m)},MOVES[f.kind].l+" logged")},
  sleep:f=>{const d=f.date||today();if(f.for&&buddies[f.for]){change(()=>S.duoLogs=[...(S.duoLogs||[]),{id:uid(),to:f.for,kind:"sleep",date:d,bed:f.bed,wake:f.wake,q:+f.q,at:Date.now()}].slice(-20),"Saved. It goes into "+firstName(f.for)+"'s sleep log next time they open the app");return}
    change(()=>{S.sleep=S.sleep.filter(e=>e.date!==d);S.sleep.push({id:uid(),date:d,bed:f.bed,wake:f.wake,q:+f.q})},"Night saved")},
  sleepGoal:f=>change(()=>S.sleepGoal=+f.h||8,"Saved"),
  manual:f=>change(()=>{const st=parseD(f.date);st.setHours(12);S.time.push({id:uid(),cat:f.cat,subjectId:f.cat==="Study"?f.subjectId:"",start:st.getTime(),end:st.getTime()+f.min*6e4})},"Time added"),
  skill:f=>change(()=>S.skills.push({id:uid(),name:f.label.trim(),days:{}})),
  freeAdd:f=>{let a=toMin(f.a),b=toMin(f.b);if(a==null||b==null)return;if(b===0)b=1440;if(b<a&&b<dayStartH()*60)b+=1440;if(b-a<15)return toast("Make it at least 15 minutes");freeSet(w=>w.concat([[a,b]]))},
  ckMeals:f=>change(()=>{const c=ckCfg();S.checkin={...(S.checkin||{}),meals:c.meals.map(([nm,hh],i)=>[nm,f["m"+i]||hh])}},"Check-in times saved"),
  customM:f=>change(()=>{S.customM={f:Math.max(5,Math.min(180,+f.f||30)),b:Math.max(0,Math.min(60,+f.b||0))}},"Saved"),
  goal:f=>change(()=>S.goals.push({id:uid(),title:f.title.trim(),cur:+f.cur||0,target:+f.target,unit:f.unit.trim(),due:f.due})),
  calls:f=>{const ph=cleanPhone(f.phone),mt=String(f.meet||"").trim().replace(/^(https?:\/\/)?(meet\.google\.com\/)?/i,"https://meet.google.com/").replace(/[?#].*$/,"").toLowerCase();
    if(f.meet&&f.meet.trim()&&!MEET_RE.test(mt)){toast("That doesn't look like a Meet link. It should look like meet.google.com/abc-defg-hij");return}
    const ta=String(f.turnApp||"").trim().toLowerCase().replace(/^https?:\/\//,"").replace(/\.metered\.live.*$/,""),tk=String(f.turnKey||"").trim();
    if((ta||tk)&&!(TURN_APP_RE.test(ta)&&TURN_KEY_RE.test(tk))){toast("That relay app name or key doesn't look right. Copy both from metered.ca → TURN Server.");return}
    change(()=>{S.phone=ph.length>=7?ph:"";S.meet=f.meet&&f.meet.trim()?mt:"";S.turn=ta?{app:ta,key:tk}:null},"Saved")},
  settings:f=>change(()=>{S.unit=f.unit;S.studyGoal=Math.max(10,+f.sg||120);S.nick=f.nick.trim().slice(0,30)},"Saved"),
  import:f=>{try{restoreFrom(JSON.parse(f.json),"the pasted backup")}catch(e){toast("That doesn't look like a backup")}}
};
{const tip=document.createElement("div");tip.className="sttip";tip.hidden=true;document.body.appendChild(tip);
 const show=e=>{const t=e.target.closest&&e.target.closest("[data-tip]");if(!t){tip.hidden=true;return}tip.textContent=t.dataset.tip;tip.hidden=false;const r=t.getBoundingClientRect(),x=e.clientX||r.left+r.width/2;tip.style.left=Math.max(70,Math.min(innerWidth-70,x))+"px";tip.style.top=(e.type==="focusin"?r.top:Math.min(r.top+8,e.clientY))+"px"};
 document.addEventListener("pointermove",show);document.addEventListener("pointerdown",show);addEventListener("scroll",()=>tip.hidden=true,{passive:true})}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&ui.notifOpen){ui.notifOpen=false;notifPanel()}});
document.addEventListener("input",e=>{if(e.target.dataset&&"whatif" in e.target.dataset){const c=G().courses.find(x=>x.id===ui.course),v=+e.target.value,g=c&&finishAt(c,v),m=document.getElementById("main"),set=(k,t)=>{const el=m.querySelector(`[data-wi="${k}"]`);if(el)el.textContent=t};set("p",v+"%");set("g",pct(g));set("l",letter(g));return}if(e.target.id==="chatIn"){ui.chatDraft=e.target.value;chatGrow(e.target);typingSend(!!e.target.value.trim());return}const f=e.target.dataset&&e.target.dataset.rf;if(f&&f!=="day"&&me)rfEdit(rfDay,f,e.target.value.slice(0,5000))});
document.addEventListener("change",e=>{const sid=e.target.dataset&&e.target.dataset.sess;if(!sid||peek)return;const x=S.time.find(t=>t.id===sid),t=find("todos",e.target.value);if(x&&t&&evOf(S,t.ev))setTimeout(()=>change(()=>{x.todo=t.id;x.ev=t.ev},"Counted for "+t.text.slice(0,40)),0)});
document.addEventListener("change",e=>{const wid=e.target.dataset&&e.target.dataset.w;if(!wid||peek)return;const v=e.target.value;if(!WT[v])return;setTimeout(()=>change(()=>{const x=find("events",wid);if(x)x.w=v},"Marked "+WT[v].toLowerCase()),0)});
document.addEventListener("change",e=>{const c=e.target.dataset&&e.target.dataset.cmap;if(c==null||peek)return;const v=e.target.value&&subj(e.target.value)?e.target.value:"";setTimeout(()=>{let n=0;change(()=>{S.canvasMap[c]=v;n=canvasRetag(c)});toast(`${c} → ${v?subj(v).name:"no subject"}${n?` (${n} moved)`:""}`,true)},0)});
document.addEventListener("change",e=>{if(e.target.dataset&&e.target.dataset.rf==="day"&&e.target.value){rfDay=e.target.value>today()?today():e.target.value;render()}});
document.addEventListener("keydown",e=>{if(e.target.id==="chatIn"&&e.key==="Escape"&&ui.reply){e.preventDefault();ACT.chatReplyX();return}if(e.target.id==="chatIn"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();e.target.form.requestSubmit()}});
document.addEventListener("toggle",e=>{const d=e.target;if(d&&d.dataset&&d.dataset.keep)ui.colOpen[d.dataset.keep]=d.open},true);
