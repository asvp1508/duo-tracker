/* The still picture behind every tab of a look, darker under the cards. One picture, never animated, so it costs nothing while you scroll. */
let lwBk=null;
function lwBack(k){if(!k||k==="glass"){lwBk?.remove();lwBk=null;return}if(!lwBk){lwBk=document.createElement("div");lwBk.id="lwBack";lwBk.setAttribute("aria-hidden","true");document.body.prepend(lwBk)}
  if(lwBk.dataset.k===k)return;lwBk.dataset.k=k;const L=lwOf(k),r=document.documentElement.style;lwBk.style.setProperty("--p",`url(${new URL(`img/looks/${k}/bp.webp`,location.href)})`);lwBk.style.setProperty("--l",`url(${new URL(`img/looks/${k}/bl.webp`,location.href)})`);r.setProperty("--lwf",L[2]);r.setProperty("--lwr",L[7])}
