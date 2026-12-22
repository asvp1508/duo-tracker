/* The Wonders tab: every full-screen scene in one place, each shown by a still taken from the scene itself
   (img/wonders/still-*.webp, made by tests/make-wonder-stills.mjs). */
TABS.splice(TABS.findIndex(t=>t[0]==="dharma")+1,0,["wonders","Wonders"]);
QGROUPS.find(g=>g[0]==="You")[1].unshift("wonders");
if(location.hash==="#wonders")tab="wonders";
IC.wonders='<path d="M8 7.5h8l1.2 10.5H6.8z"/><path d="M9.5 7.5V5h5v2.5M12 5V3M5 20.5c1.2-.9 2.3-.9 3.5 0s2.3.9 3.5 0 2.3-.9 3.5 0 2.3.9 3.5 0"/><path d="M12 11v3"/>';
const WONDERS=[["flute","Krishna's flute","Draw with your finger. Every stroke plays, and the light finds him."],["river","Lantern river","One good thing a night, floating down a mountain river."],["galaxy","Your year as a galaxy","Every session, workout and night of sleep as a star."]];
V.wonders=()=>{if(peek)return "";lnLoad();return `<div class="wdt">${WONDERS.map(([k,n,d])=>`<button data-act="wonder" data-id="${k}"><img src="img/wonders/still-${k}.webp" alt="" loading="lazy"><span><b>${esc(n)}</b><small>${esc(d)}</small></span></button>`).join("")}</div>`};
/* Evenings only, one quiet row on Today until tonight's lantern is lit. */
function lanternRow(){if(peek||!me)return "";const h=new Date().getHours();if(h<19&&h>=dayStartH())return "";lnLoad();if(lnTonight())return "";
  return `<section class="card lnrow"><img src="img/wonders/still-river.webp" alt=""><span class="grow"><b>One good thing about today?</b><br><span class="mute">Write it and it floats off as a lantern.</span></span><button class="go" data-act="wonder" data-id="river" data-w="1">Light a lantern</button></section>`}
