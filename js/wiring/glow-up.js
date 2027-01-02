/* ---------- wiring: workouts and sleep from Glow-Up (js/gym/glow-up.js) ----------
   Same query as Reflect's listener, so it costs no extra reads. */
{const _l=rfListen;rfListen=()=>{const a=_l(),b=guListen();return()=>{a();b();guDoc=null}}}
