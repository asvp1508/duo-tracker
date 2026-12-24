/* Head control: the small panel in the corner while it's on (a little face that moves like yours), and the card that turns it on. */
function nodPanel(){
  const el=document.createElement("div");el.id="nod";el.setAttribute("role","region");el.setAttribute("aria-label","Head control");
  el.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="ring" cx="24" cy="24" r="21"/><circle class="fill" cx="24" cy="24" r="21" pathLength="1"/><g class="face"><ellipse cx="24" cy="24" rx="10.5" ry="13"/><path d="M19.5 22v1.5M28.5 22v1.5M20 29.5c2.4 2 5.6 2 8 0"/></g></svg>
   <span class="nod-say" role="status">Starting…</span><button data-act="nodCenter" title="Use how I'm sitting now as level">Recenter</button><button data-act="nodStop">Stop</button>`;
  document.body.appendChild(el)}
function nodSay(X){const o=X.o,R=tab==="cards"&&!peek&&ui.review;
  if(!X.tr)return X.load>0&&X.load<1?"Getting it ready, first time only: "+Math.round(X.load*100)+"%":"Starting…";
  if(o.state==="start"||o.state==="learn")return "Look at the screen and hold still";
  if(o.state==="lost")return "I can't see your face";
  if(o.scroll)return o.scroll>0?"Scrolling down":"Scrolling up";
  if(o.state==="away")return "Paused while you look away";
  return R?R.flip?"Lean right for Good, left for Again":"Nod to flip":"Tilt your head up or down to scroll"}
function nodShow(X){const el=document.getElementById("nod");if(!el)return;const o=X.o,t=nodSay(X),s=el.querySelector(".nod-say");
  if(s.textContent!==t)s.textContent=t;
  el.classList.toggle("on",!!o.scroll);el.classList.toggle("off",o.state==="lost"||o.state==="away");
  const y=Math.max(-8,Math.min(8,o.down*.45)),r=Math.max(-35,Math.min(35,o.roll));
  el.querySelector(".face").style.transform=`translateY(${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`;
  el.querySelector(".fill").style.strokeDashoffset=1-(X.tr?o.wait||0:X.load)}
function nodCard(){return `<section class="card wide nodcard"><div class="row"><div class="grow"><h2>Head control</h2><p class="mute">Study with your hands full. The camera watches how your head moves and Duo follows.</p></div><button class="${HEAD?"":"go"}" data-act="${HEAD?"nodStop":"nodStart"}" aria-label="${HEAD?"Stop":"Start"} head control">${HEAD?"Stop":"Start"}</button></div>
  <ul><li><b>Tilt up or down and hold</b> to scroll. Tilt further to go faster.</li><li><b>Nod</b> to flip a flashcard.</li><li><b>Lean right</b> for Good, <b>lean left</b> for Again, once the answer is showing.</li></ul>
  <p class="mute">Looking down at your plate won't do anything. The video stays on your device and is never saved.</p></section>`}
