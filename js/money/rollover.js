/* ---------- money rollover ----------
   What's left at the end of a month starts the next one, month after month, until a month is switched off.
   S.mRoll = {"2027-01":false} holds the months that start without the old money; a month that isn't there rolls over.
   Nothing is added to S.money, so the $50 you got in December stays December's money in and is never counted twice.
   A month that ends below zero hands on nothing. */
const mCents=n=>Math.round(n*100)/100;
const mNext=ym=>addDays(ym+"-28",7).slice(0,7),mPrev=ym=>addDays(ym+"-01",-1).slice(0,7);
const mName=ym=>parseD(ym+"-01").toLocaleDateString(undefined,{month:"long"});
const mRolls=ym=>(S.mRoll||{})[ym]!==false;
/* {from: what the month before had left, carry: what of it this month starts with, left: this month's money with it} */
function mRoll(ym){
  const net={};(S.money||[]).forEach(m=>{const k=String(m.date).slice(0,7);if(/^\d{4}-\d\d$/.test(k)&&k<=ym)net[k]=(net[k]||0)+(m.in?1:-1)*(+m.amt||0)});
  let k=Object.keys(net).sort()[0]||ym,from=0;
  for(;;k=mNext(k)){const carry=mRolls(k)?from:0,left=mCents(carry+(net[k]||0));if(k>=ym)return {from,carry,left};from=Math.max(0,left)}}
/* under the totals: the switch for this month, and the month with or without the old money */
function mRollBox(ym,got,spent){
  const r=mRoll(ym),n=mName(ym),p=mName(mPrev(ym)),on=mRolls(ym),solo=ui.mSolo,nx=mName(mNext(ym));
  const sum=`${money(got)} in − ${money(spent)} spent`;
  const box=r.from?`<button class="sw${on?" on":""}" data-act="mRoll" data-id="${ym}" role="switch" aria-checked="${on}"><i></i><span class="grow">Roll over ${money(r.from)} from ${p}<br><span class="mute">${on?"Keeps going every month until you turn it off.":`Off, so ${n} starts at $0.`}</span></span></button>
   ${on?`<div class="seg" role="group" aria-label="What to count"><button class="${solo?"":"on"}" data-act="mSolo" data-id="" aria-pressed="${!solo}">With ${p}'s money</button><button class="${solo?"on":""}" data-act="mSolo" data-id="1" aria-pressed="${!!solo}">${n} only</button></div>
   <p>${solo?`${sum} = <b>${money(mCents(got-spent))}</b>`:`${money(r.carry)} rolled over + ${sum} = <b>${money(r.left)}</b>`}</p>`:""}`:"";
  const go=r.left>0?`<p class="mute">${mRolls(mNext(ym))?`${money(r.left)} left rolls into ${nx}.`:`${nx} starts without the ${money(r.left)} left here.`}</p>`:"";
  return box||go?`<div class="mroll">${box}${go}</div>`:""}
Object.assign(ACT,{
  mRoll:ym=>{const on=!mRolls(ym);change(()=>{S.mRoll={...S.mRoll,[ym]:on}},on?"Rollover is on for "+mName(ym):mName(ym)+" starts without the old money")},
  mSolo:v=>{ui.mSolo=!!v;render()},
});
