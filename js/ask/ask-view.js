/* Ask Duo: the answer card at the top of Search, the example questions, and the "Ask Duo" row on Today. */
function askHTML(r,q){if(!r)return "";
  const coach=`<button type="button" data-ask-coach>✨ Ask the Coach</button>`;
  if(r.cant)return `<div class="askcard"><b>I can't work that one out exactly</b><p class="mute">${r.duo?"Ask Duo only looks at your own logs. Your duo's numbers are on the Duo tab.":"I'm good at when, how much, how often, averages, bests and comparisons from your own logs. Your Coach can take a guess at the rest."}</p><div class="row">${coach}</div></div>`;
  const mx=r.bars?Math.max(...r.bars.map(b=>b[1])):0,name=(TABS.find(t=>t[0]===r.tab)||[])[1]||"";
  return `<div class="askcard">${r.left&&r.left.length?`<p class="askskip">I didn't get “${esc(r.left.slice(0,4).join(" "))}”, so this may not be what you asked.</p>`:""}<small>${esc(r.read)}</small><b class="askbig">${esc(r.big)}</b>${r.sub?`<p>${esc(r.sub)}</p>`:""}
   ${mx>0&&r.bars.length>1?`<div class="askbars" aria-hidden="true">${r.bars.map(([d,v])=>`<i title="${esc(askDate(d))}" style="height:${v?Math.max(6,Math.round(100*v/mx)):2}%"></i>`).join("")}</div><div class="askends mute" aria-hidden="true"><span>${esc(askDate(r.bars[0][0]))}</span><span>${esc(askDate(r.bars[r.bars.length-1][0]))}</span></div>`:""}
   ${r.rows&&r.rows.length?`<ul class="askrows${r.wide?" wide":""}">${r.rows.map(([a,b])=>`<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join("")}</ul>`:""}
   <div class="row">${name?`<button type="button" data-ask-tab="${esc(r.tab)}">Open ${esc(name)}</button>`:""}${coach}</div></div>`}
/* example questions, only ones your logs can answer; a different few each day */
function askIdeas(n){const s=S.subjects.map(x=>[x.name,coMin(S,win(S,30),x.id)]).sort((a,b)=>b[1]-a[1])[0],L=[];
  if(S.sleep.length)L.push("When did I last sleep 8 hours?","What's my average bedtime this month?","How many nights did I sleep under 6 hours this month?");
  if(s&&s[1])L.push(`How much did I study for ${s[0]} this month?`,"What day of the week do I study most?","Did I study more this week than last week?");
  if(S.sets.length||movesOf(S).length)L.push("How often do I go to the gym?");
  if(S.food.length)L.push("How many days did I hit my protein goal this month?");
  if((S.money||[]).some(m=>!m.in))L.push("How much did I spend this month?");
  if(S.events.some(e=>e.type==="test"&&!e.done&&e.date>=today()))L.push("When is my next test?");
  L.push("What did I do yesterday?");
  const k=parseD(today()).getDate()%L.length;return L.slice(k).concat(L.slice(0,k)).slice(0,n)}
const askChips=n=>`<div class="askchips">${askIdeas(n).map(q=>`<button type="button" class="tag" data-ask="${esc(q)}">${esc(q)}</button>`).join("")}</div>`;
const askRow=()=>`<section class="card askrow"><button type="button" class="askopen" data-act="ask"><span aria-hidden="true">💭</span> Ask Duo anything about you…</button>${askChips(3)}</section>`;
