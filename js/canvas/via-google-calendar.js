/* ---------- Canvas via Google Calendar ---------- */
async function gCal(path){
  const r=await fetch("https://www.googleapis.com/calendar/v3"+path,{headers:{Authorization:"Bearer "+gTok}});
  if(r.status===401){gTok=null;try{lsSet(".gtok",null)}catch(e){}throw {msg:"Google sign-in expired. Try again."}}
  if(!r.ok){const t=await r.text();throw {msg:/insufficient/i.test(t)?"Calendar permission wasn't granted.":/accessNotConfigured|disabled/i.test(t)?"The Google Calendar API isn't turned on yet.":"Google Calendar error "+r.status}}
  return r.json();
}
