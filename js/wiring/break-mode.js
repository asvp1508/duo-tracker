/* ---------- wiring: vacation and school break mode (js/today/break-mode.js) ---------- */
{const _td=V.today;V.today=()=>{const h=_td();if(peek)return h;const c=brToday();return c?c+h:h}}
{const _du=V.duo;V.duo=()=>{const h=_du();return peek?h:brDuo()+h}}
{const _se=V.settings;V.settings=()=>{const h=_se();return h.replace(/(<section class="card"><h2>My day starts at<\/h2>)/,m=>brCard()+m)}}
/* the coach knows when you're on a break */
{const _cc=coContext;coContext=function(lite){const C=_cc(lite),b=brNow(S),s=brSoon(S,14);
  if(b)C.onBreak={kind:brKind(b)[1],name:brName(b),from:b.from,to:b.to};else if(s)C.breakComing={kind:brKind(s)[1],name:brName(s),from:s.from,to:s.to};return C}}
Object.assign(ACT,{
  brEnd:id=>brEnd(id),
  brDel:id=>change(()=>{S.breaks=brList(S).filter(b=>b.id!==id)},"Break removed"),
});
Object.assign(FORMS,{brAdd:f=>brAdd(f)});
