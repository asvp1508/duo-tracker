const CSTOP=new Set("ap honors hon h ib dual enrollment de cp gt pre intro introduction to of and the a an in for with on class course period per pd sem semester yr year block section sec grade gr room rm teacher mr mrs ms dr".split(" "));
const cWords=s=>String(s||"").toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w=>w&&!CSTOP.has(w)&&!/\d/.test(w)&&!/^[a-z]$/.test(w));
function canvasGuess(course){const cw=cWords(course);if(!cw.length)return "";const acr=cw.map(w=>w[0]).join("");
  const hit=w=>cw.includes(w)||(w.length>=3&&cw.some(c=>c.startsWith(w)||(c.length>=4&&w.startsWith(c))||(w.length>=4&&c.length>=4&&w.slice(0,4)===c.slice(0,4)&&w.slice(0,Math.ceil(Math.min(w.length,c.length)*.8))===c.slice(0,Math.ceil(Math.min(w.length,c.length)*.8)))))||(w.length>=2&&cw.length>=2&&(acr===w||acr===w.replace(/^ap/,"")));
  const sc=S.subjects.map(s=>{const sw=cWords(s.name);if(!sw.length)return {s,v:0};const sacr=sw.map(w=>w[0]).join("");if(sw.length>=2&&cw.includes(sacr))return {s,v:1};return {s,v:sw.filter(hit).length/sw.length}}).filter(x=>x.v>=.5).sort((a,b)=>b.v-a.v);
  return sc.length&&(sc.length===1||sc[0].v>sc[1].v)?sc[0].s.id:""}
const canvasMapped=c=>c&&Object.prototype.hasOwnProperty.call(S.canvasMap||{},c);
function canvasSubjFor(course){if(!course)return "";if(canvasMapped(course)){const id=S.canvasMap[course];return id&&subj(id)?id:""}return canvasGuess(course)}
function canvasRetag(course){let n=0;S.events.forEach(e=>{if(e.src!=="canvas"||e.subjHand||!e.course||(course&&e.course!==course))return;const id=canvasSubjFor(e.course);if((e.subjectId||"")!==id){e.subjectId=id;n++}});return n}
function canvasCourses(){const m={};S.events.forEach(e=>{if(e.src==="canvas"&&e.course)(m[e.course]=m[e.course]||[]).push(e)});return Object.keys(m).sort((a,b)=>a.localeCompare(b)).map(c=>({c,n:m[c].length,hand:m[c].filter(e=>e.subjHand).length}))}
async function canvasImport(interactive){
  const direct=helperOk(S.canvasHelper);
  if((!S.canvasCal&&!direct)||canvasBusy)return;if(!direct&&(!gTok||Date.now()>gExp)){if(!interactive)return;try{await gConnect()}catch(e){return toast(e.msg||"Couldn't connect to Google")}}
  canvasBusy=true;
  try{
    let items;if(direct)items=await canvasFetchDirect();else{const min=new Date(Date.now()-7*864e5).toISOString(),max=new Date(Date.now()+120*864e5).toISOString();
    items=[];let pageToken="";do{const j=await gCal(`/calendars/${encodeURIComponent(S.canvasCal)}/events?singleEvents=true&maxResults=250&timeMin=${encodeURIComponent(min)}&timeMax=${encodeURIComponent(max)}${pageToken?"&pageToken="+encodeURIComponent(pageToken):""}`);items=items.concat(j.items||[]);pageToken=j.nextPageToken||""}while(pageToken&&items.length<1500);}
    let add=0,upd=0;const first=!S.canvasLast,fresh=[]; // the very first sync brings in everything, so none of it counts as "new"
    change(()=>{
      items.forEach(ev=>{if(ev.status==="cancelled"||!ev.start)return;
        const title=String(ev.summary||"Untitled").slice(0,140),sd=ev.start.date||ev.start.dateTime;if(!sd)return;
        let date,time="";if(ev.start.date)date=ev.start.date;else{const d=new Date(sd);date=dk(d);time=pad(d.getHours())+":"+pad(d.getMinutes());if(time==="23:59")time=""}
        const type=/\b(test|exam|quiz|midterm|final)\b/i.test(title)?"test":"assignment",clean=title.replace(/\s*\[[^\]]+\]\s*$/,"");
        let ex=S.events.find(e=>e.extId===ev.id);
        if(!ex){ex=S.events.find(e=>e.src==="canvas"&&e.title===clean&&Math.abs(parseD(e.date)-parseD(date))<=864e5*1.5&&!items.some(o=>o.id===e.extId));if(ex)ex.extId=ev.id}
        const course=canvasCourseOf(title);
        if(ex){if(!ex.edited&&(ex.title!==clean||ex.date!==date||ex.time!==time)){if(ex.date!==date&&first===false&&!ex.done){ex.movedFrom=ex.date;ex.movedAt=Date.now();ex.ack=false;fresh.push(ex)}ex.title=clean;ex.date=date;ex.time=time;upd++}
          if(course&&ex.course!==course){if(!ex.course&&ex.subjHand===undefined&&ex.subjectId&&ex.subjectId!==canvasOldGuess(title))ex.subjHand=true;ex.course=course}
          if(course&&!ex.subjHand){const id=canvasSubjFor(course);if((ex.subjectId||"")!==id){ex.subjectId=id;upd++}}}
        else{const ne={id:uid(),extId:ev.id,src:"canvas",title:clean,course,date,time,type,w:guessW(clean,type),subjectId:canvasSubjFor(course),remind:type==="test"?3:1,done:false};if(!first&&daysUntil(date)>=0){ne.newAt=Date.now();fresh.push(ne)}S.events.push(ne);add++}
      });
      S.canvasLast=Date.now();
    });
    if(interactive||add||upd)toast(add||upd?`Canvas: ${add} new, ${upd} updated`:"Canvas is up to date");
    if(fresh.length){ping("alert");osNotify(fresh.length===1?(fresh[0].movedAt&&!fresh[0].newAt?"Due date moved":"New on Canvas"):fresh.length+" Canvas updates",fresh.slice(0,4).map(e=>(e.movedAt&&!e.newAt?"Moved: ":"")+e.title+(e.course?" · "+e.course:"")).join("\n"),"canvas")}
    canvasErr="";
  }catch(e){canvasErr=e.msg||("Couldn't import from Canvas"+(e&&e.message?": "+e.message:""));if(interactive){toast(canvasErr);render()}}
  finally{canvasBusy=false}
}
function canvasMapCard(){const L=canvasCourses();if(!L.length)return "";
  return `<section class="card wide"><h2>Canvas classes</h2><p class="mute" style="margin-top:-6px">Pick the subject for each Canvas class once. Every assignment from that class goes there, new ones too. Anything you changed by hand on a single assignment stays how you set it.</p>
  ${S.subjects.length?`<ul class="list">${L.map(x=>{const set=canvasMapped(x.c),cur=canvasSubjFor(x.c);return `<li style="flex-wrap:wrap"><span class="grow" style="min-width:180px"><b>${esc(x.c)}</b><br><span class="mute">${x.n} item${x.n>1?"s":""}${x.hand?` · ${x.hand} you changed by hand`:""}${set?"":cur?" · my guess":" · not matched yet"}</span></span><select data-cmap="${esc(x.c)}" aria-label="Subject for ${esc(x.c)}"${set?"":' style="border-style:dashed"'}>${subjOpts(cur,"No subject")}</select>${!set&&cur?`<button class="go" data-act="cmapOk" data-id="${esc(x.c)}">Looks right</button>`:""}${x.hand?`<button data-act="cmapAll" data-id="${esc(x.c)}">${x.n>1?`Put all ${x.n} here`:"Put it here"}</button>`:""}</li>`}).join("")}</ul>`:`<p>Add your subjects in the Study tab first, then match your classes here.</p>`}</section>`}
