/* Sunday reset: the invite on Today, the week's wins, and the row on To-do that opens it any day. */
/* Sundays, and Mondays if you missed it. Quiet while you're on a break that covers the whole week. */
function sunBanner(){if(peek||!me)return "";const t=today(),d=parseD(t).getDay(),k=sunKey(),b=brNow(S);
  if(d>1||sunOf(k)||lsGet(".sunNo","")===t||(b&&b.to>=addDays(k,6)))return "";
  const n=sunOld([]).length,half=(lsGet(".sunr",null)||{}).k===k;
  return `<section class="card wide sunban"><span class="sunic" aria-hidden="true">🌅</span><div class="grow"><b>${d?"<span class=\"sunst\">Still time for your </span>Sunday reset":"Sunday reset"}</b><br><span class="mute">${n?`${n} old to-do${n>1?"s":""} to clear, then set up your week.`:"Set up your week."} About 10 minutes.</span></div><button class="go" data-act="sunOpen">${half?"Carry on":"Start"}</button><button class="linkb" data-act="sunNo">Not today</button></section>`}
function sunWinRows(k){const x=sunOf(k);return x?x.wins.map((w,i)=>`<button class="sw${w.d?" on":""}" data-act="sunWin" data-id="${k}|${i}" role="switch" aria-checked="${!!w.d}"><i></i><span class="grow">${esc(w.t)}</span></button>`).join(""):""}
function sunWinsCard(){if(peek)return "";const k=wkOf(today()),x=sunOf(k);if(!x||!x.wins.length)return "";const n=x.wins.filter(w=>w.d).length;
  return `<section class="card wide sunwins"><div class="row"><h2 class="grow" style="margin:0">Your wins for the week</h2><span class="mute">${n===x.wins.length?"All done 🎉":n+" of "+x.wins.length}</span></div>${sunWinRows(k)}</section>`}
function sunRow(){if(peek)return "";const last=Object.keys(S.sunr||{}).sort().pop();
  return `<section class="card wide row sunrow"><span class="grow"><b>Sunday reset</b><br><span class="mute">Clear old to-dos and set up your week, any day you like.${last?" Last done "+esc(niceDate(dayOf(S.sunr[last].at)))+".":""}</span></span><button data-act="sunOpen">${sunOf(sunKey())?"Do it again":"Start"}</button></section>`}
