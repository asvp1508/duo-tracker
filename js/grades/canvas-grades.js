/* ---------- Canvas grades (same helper, ?what=grades; token lives only in the person's own script) ---------- */
let gradesErr="",gradesCode="",gradesBusy=false;
function matchSubjectName(name){return canvasSubjFor(name)}
async function gradesFetch(){let r;
  try{r=await fetch(S.canvasHelper.trim()+"?what=grades",{redirect:"follow",cache:"no-store"})}catch(e){throw {msg:"Blocked: the browser couldn't read your helper's reply. Check the deployment's \"Who has access\" is set to Anyone, or turn off an ad blocker for this site.",code:"blocked"}}
  if(!r.ok)throw {msg:`Your helper answered HTTP ${r.status}${r.status>=500?" (the script crashed, check the FEED and TOKEN lines)":""}.`,code:"http"};
  const t=await r.text();
  if(t.startsWith("ERR:"))throw {msg:"Helper says: "+t.slice(4).trim()+".",code:/no token/i.test(t)?"notoken":/token/i.test(t)?"badtoken":"err"};
  if(t.includes("BEGIN:VCALENDAR"))throw {msg:"Your helper is the older version that only knows assignments. Do the steps below once to add grades.",code:"old"};
  let j;try{j=JSON.parse(t)}catch(e){throw {msg:"Your helper sent something that isn't grades, usually a Google sign-in page. Check access is set to Anyone.",code:"html"}}
  if(!j||!Array.isArray(j.courses))throw {msg:"Your helper's reply didn't have any courses in it.",code:"empty"};
  return j.courses}
function gradesMerge(list){const g=G(),cs=g.courses,hid=g.hidden||[];let n=0;
  list.forEach(k=>{const cid=String(k.id),nm=String(k.name||"Course").trim();if(hid.includes(cid))return;
    let c=cs.find(x=>x.canvasId===cid);
    if(!c){c=cs.find(x=>!x.canvasId&&x.name.trim().toLowerCase()===nm.toLowerCase());if(c)c.canvasId=cid}
    if(!c){c={id:uid(),name:nm.slice(0,80),subjectId:matchSubjectName(nm,nm),mode:"points",target:90,cats:[],items:[],canvasId:cid};cs.push(c);n++}
    c.canvas={score:k.score==null?null:+k.score,grade:k.grade?String(k.grade):"",period:k.period?String(k.period):"",full:!!k.groups,at:Date.now()};
    if(!Array.isArray(k.groups))return;
    c.mode=k.weighted&&k.groups.some(x=>+x.weight>0)?"weighted":"points";
    const seenC=new Set(),seenI=new Set();
    k.groups.forEach(gr=>{const gid=String(gr.id);seenC.add(gid);let cat=c.cats.find(x=>x.canvasId===gid);
      if(!cat){cat={id:uid(),name:"",weight:0,canvasId:gid};c.cats.push(cat)}
      cat.name=String(gr.name||"Assignments").slice(0,60);cat.weight=+gr.weight||0;
      (gr.items||[]).forEach(a=>{const aid=String(a.id),an=String(a.name||"Untitled").trim();seenI.add(aid);let it=c.items.find(x=>x.canvasId===aid);
        if(!it){it=c.items.find(x=>!x.canvasId&&x.name.trim().toLowerCase()===an.toLowerCase());if(it)it.canvasId=aid}
        if(!it){it={id:uid(),name:"",catId:"",max:0,exp:"",score:"",canvasId:aid};c.items.push(it)}
        it.name=an.slice(0,140);it.catId=cat.id;it.max=+a.max||0;it.score=a.score==null?"":+a.score;it.due=a.due||"";it.missing=!!a.missing})});
    c.items=c.items.filter(x=>!x.canvasId||seenI.has(x.canvasId));
    c.cats=c.cats.filter(x=>!x.canvasId||seenC.has(x.canvasId));
  });
  return n}
async function gradesSync(interactive){if(!helperOk(S.canvasHelper)||gradesBusy||peek)return;gradesBusy=true;if(interactive&&tab==="grades")render();
  try{const list=await gradesFetch();let n=0;change(()=>{n=gradesMerge(list);S.gradesLast=Date.now()});gradesErr="";gradesCode="";
    if(interactive)toast(list.length?`Grades synced from Canvas: ${list.length} course${list.length===1?"":"s"}${n?`, ${n} new`:""}`:"Canvas didn't list any classes you're a student in")}
  catch(e){gradesErr=e.msg||("Couldn't get grades"+(e&&e.message?": "+e.message:""));gradesCode=e.code||"";if(interactive)toast(gradesErr)}
  finally{gradesBusy=false;if(tab==="grades")render()}}
