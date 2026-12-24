/* ---------- desk mode: the glass of water ----------
   Fills up as you log glasses today. Tap it to log one. The water only moves when the count changes. */
const DKG_H=166;
const deskGlassSvg=()=>`<svg viewBox="0 0 120 204" aria-hidden="true"><defs>
  <clipPath id="dkgIn"><path d="M18 12 L27 180 Q28 187 36 187 H84 Q92 187 93 180 L102 12Z"/></clipPath>
  <linearGradient id="dkgW" x1="0" x2="1"><stop offset="0" stop-color="#1c5f86"/><stop offset=".18" stop-color="#5fb4d8"/><stop offset=".5" stop-color="#3b8fb9"/><stop offset=".84" stop-color="#2a78a3"/><stop offset="1" stop-color="#8ad3ee"/></linearGradient>
  <linearGradient id="dkgD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9f0ff" stop-opacity=".28"/><stop offset=".35" stop-color="#0a2b40" stop-opacity="0"/><stop offset="1" stop-color="#041a2a" stop-opacity=".5"/></linearGradient>
  <linearGradient id="dkgE" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".4"/><stop offset=".07" stop-color="#fff" stop-opacity=".06"/><stop offset=".5" stop-color="#fff" stop-opacity=".02"/><stop offset=".93" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".34"/></linearGradient>
  <linearGradient id="dkgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".05"/><stop offset=".6" stop-color="#cfeeff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs>
  <path d="M13 10 L23 188 Q24 200 36 200 H84 Q96 200 97 188 L107 10Z" fill="url(#dkgE)"/>
  <g clip-path="url(#dkgIn)"><g class="dkgw"><rect x="10" y="20" width="100" height="190" fill="url(#dkgW)" opacity=".86"/><rect x="10" y="20" width="100" height="190" fill="url(#dkgD)"/>
    <ellipse cx="60" cy="20" rx="44" ry="6.5" fill="#a5def2"/><ellipse cx="60" cy="20.8" rx="41" ry="5" fill="#5aa9ca"/><path d="M26 19 Q44 14.6 66 15.4" stroke="#fff" stroke-opacity=".75" stroke-width="1.2" fill="none"/></g></g>
  <path d="M26 187 H94 Q94 200 84 200 H36 Q26 200 26 187Z" fill="url(#dkgB)"/>
  <ellipse cx="60" cy="10" rx="47" ry="6.8" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6"/>
  <path d="M24 26 L31 170" stroke="#fff" stroke-opacity=".42" stroke-width="3.4" stroke-linecap="round"/><path d="M96 34 L90 150" stroke="#fff" stroke-opacity=".16" stroke-width="2" stroke-linecap="round"/></svg>`;
/* how far down the water sits (0 = full to the brim) */
const deskGlassY=(n,goal)=>n<=0?DKG_H+14:Math.round((1-Math.min(1,n/goal))*DKG_H*.94);
