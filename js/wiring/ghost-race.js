/* ---------- wiring: the ghost race sits at the top of Stats, only on your own ---------- */
{const _st=V.stats;V.stats=()=>{const h=_st();return peek?h:grCard()+h}}
{const _render=render;render=function(){_render.apply(this,arguments);if(tab!=="stats")grPos=null;else if(me&&!peek)startGhostRace()}}
