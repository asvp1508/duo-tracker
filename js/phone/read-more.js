/* On phones the grey text under a card's title is cut to two lines (css/phone.css). Tap it to read the rest, tap again to fold it. */
document.addEventListener("click",e=>{const p=e.target.closest&&e.target.closest("#main .card>h2+p.mute");if(!p||e.target.closest("a,button")||!(p.classList.contains("full")||p.scrollHeight>p.clientHeight+2))return;p.classList.toggle("full")});
