/* ---------- Dec 11: Dhiya's birthday ----------
   Dormant every other day: no card, no setting, no tab, nothing drawn. It wakes from midnight Dec 11 New York time
   until the viewer's own day rollover on Dec 12 (default 3 AM), checked against the web server's clock so a wrong device
   clock can't set it off early. She gets a lamp to light; her duo gets told it's her day. */
const BD={art:"img/wisdom.webp",m:12,d:11,tz:"America/New_York",name:"Dhiya",her:"54a300efa4f0d55da6b2beaa2022c6d6de0f2301d889ab65918cf0be07c2cf01",
  /* Arjun's note, sealed with a key only her own sign-in can make */
  box2:"CDnIVWmJ983CvnfiS1bFhcVSFljdh2eHTwHSs92wBFm7vbbm5GNQH6ck+kvKdbh897h7RI4Ik/Z88oduH6o5thPQoP+nVncXtX+5CjcmVteaIpO/21dH1xtNtcw1CniMrXbIbbow7z84PhnOQHKssp1a8o1QmcNH1qryu/l71SaWPwml5HojJeEn3Q3cP+HlGPcP+W6f+1YtiB6kfG0Aa+KGOezXakct3WrIeN3N9lcOx57zVTqDEWS1LOMuEVfBBT8IazCubSN64ZpsysWzN0itRkPbC2znh+wirU6wVZ7lLI8PFaN8B25rDgxdgeNZ+C4bs7uuOthsNQeIE+hPXMxgsJDRVGFRCLQ+mdwXl1acKtBNPw6Q7rsz3tdyAa6kuFlt3QEGKIhATmm1jABbMLzwQLlD7IhRFCp5x1XvUfS2NBEMBI+aVQSUrYFHUXet0lYSwMGEqFveYWA6JYJXMHJ/O3LczJ4pvo+O/C+jB2Df402i/w6j3oVhxrfleMWh10ZghHtDkLkvMyqI3V17W9urqH/bbf+Vv9csOWPOl5/kKIpXZa5X32uYtreSA7mvZ3ad919G/cxXDJAkGDnsurD9Vjnlh77n3hiEUAgYg2q8ELaA2cvq3hEMDUuzLLUUy37Dt+2YjhTq8QmpySvtMtL2XNkjjC3pWKr/wjyLZM+q4/Eco7ZvZBFJDuMEcG4u9Fp75G2NzX100wU7r1KAYbBEUzlwE3U8gOdEvDRZFeZ3rfggaONRVxnef4Un9Cx3S7lIOyFv6uB9Hd/9ne5sn4GSyuPbAbe4FExQ/AN5b6MgqeZigdNSbJCk44LOoFChsQvihZz0Gzz4TlJ52jSMvlzfZmi558VFOY3tHDI8WJdS9nFrEBL2Q1hRoumAc7TR66dr9L3UmkhDMBu41arxoxuwiiD7ZRpjtgPBcYyYRzlV1doyJofk", /* the same note sealed for Arjun's own sign-in, for his private rehearsal */
  box:"jn3YvnRBwNXP1W3n+Nd3XM0HLA3b5dUVTB5t9QrirFIln8TmrNJj9wOfaYBxZwNS49Iic1pijME/sUeKLWqMjP5D37zU0pdx64qPIE/BaKVR7QyjgFgc6GiL0v3xt+zouggoV4ooUHeXoHfRqFfuXO0qY0JXhLoSyyHOxiHAtSJYrCKsfy0B0NlhX366Aa57QIy7FrbxiiqzjKemvE9U3zFiQSmdGKdRYaBHVsxQ7T6Xh7qGfrYabgb0OlrbdOQF1aU1iFa4/4o+RkwlwVyDx3SdqH8KDDglClGwoptII5uCcHHvcMPNQ/YxROTDTQ8QRits+nfU6iZOotWTabvBfKMhQCt1+CWLFGjcOMAUegV9x7rOzXQzz1Hs/fUpnLF/NlgVDnKOFszVQX55GfAdFuNw/iXEnAPpmu3q0Aic4cc79KZmAHKjOyHbULpVkeUIw4HY6/sZ3vogMqC6VdKWCmkr+huB/pfFoUXksXtSejQdkoYacOYD8TZTfoMMuuqvjobLkoqznSmQqK4ttarrVLGjtvRx+ApfG/nSsxlof1dQRB9fSAd2nQt48dOt/V7uImIpOkBxGXacH6nr3X03YA3S6CYTtIrhmdHHndUXjUHqhALHYt7VXdt9G+a2qBBg1ATG6XCmmGDBau9XVMcbqzYY6vFdivn1GidwJVV0QvdpMJPMZgQxCWrtTC4xGXgPwuwMg+fbGn6jQgVQUQU9J/OQEK9PqrvnktmDjw9pUcgLThsPyfcggSIxaHZCbEnX8rE/AZbSPdUln1dhGYl2tOzhjMc6WeHTp9VVVhurgSoQO2LoUtovJfwpkS7mbXhk1TYl7fx33/7CfncLz7mZpDOG/jxw+KiEzue9WtK2PiwvFA3tCASoN1uDxj4K/BdDq0az3wix3NHS0ZFBicJ0WDMyTomKHtuphNlbiHclQnGT4RSgrNK/"};
let bdBoxNote="";
async function bdOpenBox(email,box){try{const k=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("duo-bday|"+String(email||"").trim().toLowerCase())),key=await crypto.subtle.importKey("raw",k,"AES-GCM",false,["decrypt"]),b=Uint8Array.from(atob(box),c=>c.charCodeAt(0));
  bdBoxNote=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b.slice(0,12)},key,b.slice(12)))}catch(e){bdBoxNote=""}}
let bdPrev=false,bdClockAt=0,bdSkew=0,bdReady=false,bdHer=null,bdWas=false,bdRAF=0,bdAmbRAF=0;
const bdFmt=(()=>{try{return new Intl.DateTimeFormat("en-US",{timeZone:BD.tz,year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric",hourCycle:"h23"})}catch(e){return null}})();
function bdParts(ms){if(!bdFmt)return null;const o={};bdFmt.formatToParts(new Date(ms)).forEach(p=>o[p.type]=+p.value);return {y:o.year,m:o.month,d:o.day,h:o.hour%24,mi:o.minute}}
function bdOn(){if(!bdReady||!me||bdHer===null)return false;const p=bdParts(Date.now()+bdSkew);if(!p)return false;
  if(p.m===BD.m&&p.d===BD.d)return true;if(p.m===BD.m&&p.d===BD.d-1&&p.h===23&&p.mi>=59)return true; /* starts at 11:59 PM the night before */const nx=new Date(Date.UTC(p.y,BD.m-1,BD.d+1));return p.m===nx.getUTCMonth()+1&&p.d===nx.getUTCDate()&&p.h<dayStartH()}
const bdYear=()=>{const p=bdParts(Date.now()+bdSkew);return p?(p.m===BD.m?p.y:p.y-1):0};
/* trust only the server's clock: GitHub Pages stamps every reply with its own Date. No server time, no celebration. */
async function bdClock(){if(bdReady||Date.now()-bdClockAt<60e3)return;bdClockAt=Date.now();try{const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),8000),t0=Date.now();
  const r=await fetch(location.href.split("#")[0],{method:"HEAD",cache:"no-store",signal:ctl.signal});clearTimeout(to);
  const sv=Date.parse(r.headers.get("date")||"");if(r.ok&&sv){bdSkew=sv+500-(t0+Date.now())/2;bdReady=true;bdCheck()}}catch(e){}}
bdClock();
/* the real day, for everyone; bdLive adds Arjun's private rehearsal (in memory only, never saved or synced, and impossible on her account) */
const bdLive=()=>bdOn()||(bdPrev&&bdHer===false);
const bdShowHer=()=>bdOn()?bdHer===true:bdLive();
async function bdWho(email){const s=String(email||"").trim().toLowerCase();try{if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")===BD.her}}catch(e){}try{return bdSha(s)===BD.her}catch(e){return false}}
const bdBud=()=>buddyIds()[0]||null;
const bdNote=()=>{if(!bdOn())return bdPrev&&bdHer===false?bdBoxNote||(S.bdayNote&&S.bdayNote.text)||"":"";if(bdHer){const b=bdBud();return b&&buddies[b]&&buddies[b].bdayNote&&buddies[b].bdayNote.text||bdBoxNote}return S.bdayNote&&S.bdayNote.text||""};
const bdSign=n=>{const L=String(n||"").split("\n"),z=(L[L.length-1]||"").trim();return z.startsWith("~")&&L.length>1?{body:L.slice(0,-1).join("\n"),sign:z}:{body:String(n||""),sign:"— "+bdFrom()}};
const bdFrom=()=>bdOn()?(bdHer?(bdBud()?firstName(bdBud()):"Arjun"):""):firstName(me);
const bdSeenKey=()=>"duoTracker.bday."+bdYear()+"."+me;
function bdCheck(){bdClock();const on=bdLive();if(on!==bdWas){bdWas=on;if(me&&!loading)render()}if(on)bdAmbient();else bdAmbStop();
  if(bdOn()&&me&&!loading&&!peek&&!document.getElementById("focus")&&!document.getElementById("bday")&&!bdLs(bdSeenKey()))bdOpen()}
const bdLs=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
setInterval(bdCheck,20e3);document.addEventListener("visibilitychange",()=>{if(!document.hidden)bdCheck()});
