/* ---------- one message ----------
   c = {byId, multi, last: my newest message, seen}. join = same person, right after the one before. */
function sysHTML(x){const mine=x.from===me;
  return `<div class="msg sys"><span class="bub">${esc(mine?"You":firstName(x.from))} ${chatText(mine?x.x.replace(/\btheir messages\b/,"your messages"):x.x)}</span><small class="mt">${chatTime(x.t)}</small></div>`}
const canEdit=x=>x.from===me&&!!x.x&&!x.v&&!x.u&&!x.pend&&!x.sk;
function msgHTML(x,c,join){
  const mine=x.from===me,id=esc(x.id),bare=(x.i||x.g)&&!x.x&&!x.r&&!x.u,pic=!!(x.i||x.g),card=!x.sk&&linkCard(x),only=card&&linkOnly(x.x);
  const cls="msg"+(mine?" me":"")+(join?" join":"")+(pic?" pm":"")+(card?" lm":""),bub="bub"+(pic?" hp":"")+(bare?" po":"")+(x.sk&&!x.r?" sb":"")+(card?" lb":"");
  const body=(x.sk?stickerHTML(x):x.x&&!only?`<span class="bt">${chatText(x.x)}</span>`:"")+(card||"");
  const state=mine&&c.last&&x.id===c.last.id?(x.pend?" · Sending photo…":isStuck(x)?" · Not delivered yet, still trying":CHAT[me]&&CHAT[me].pending&&!RT.ok.has(x.id)?" · Sending…":c.seen?" · Seen":""):"";
  return `<div class="${cls}" data-mid="${id}">${!mine&&c.multi&&!join?`<small class="who2">${esc(firstName(x.from))}</small>`:""}<div class="brow"><span class="${bub}">${chatQuote(x.r&&{...x.r,at:x.t},c.byId)}${x.u?`<span class="urg">❗ Important</span>`:""}${x.i?picHTML(x):""}${x.g?gifHTML(x):""}${x.v&&x.v.id?vnHTML(x):""}${body}</span>`
    +`<button type="button" class="rbtn" data-act="chatReply" data-id="${id}" aria-label="Reply" title="Reply">${RE_IC}</button>${canEdit(x)?`<button type="button" class="rbtn ebtn" data-act="chatEdit" data-id="${id}" aria-label="Edit" title="Edit">✎</button>`:""}<button type="button" class="rbtn mbtn" data-act="chatMenu" data-id="${id}" aria-label="React and more" title="React and more">☺</button></div>`
    +`${reactHTML(x)}<small class="mt">${isStarred(x.id)?"⭐ ":""}${chatTime(x.t)}${lateTxt(x)}${x.e?" · edited":""}${state}${FX[x.fx]?` · <button type="button" class="fxre" data-act="fxAgain" data-id="${id}">↻ ${FX[x.fx]}</button>`:""}</small></div>`}
