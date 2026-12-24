/* ---------- study methods ----------
   A method sets how long a focus block is (the lotus and Krishna are fully out exactly then) and the break after it.
   Each focus block is its own time entry; breaks aren't logged. S.brk = {subjectId,method,round,start,dur} while on a break. */
const METHODS=[
 {id:"free",n:"Open",focus:45,brk:0,d:"No clock to beat. The lotus opens over 45 minutes and you stop when you're done."},
 {id:"pomo",n:"Pomodoro",focus:25,brk:5,long:15,every:4,d:"25 minutes on, 5 off. Every 4th break is 15. Good for homework and memorising."},
 {id:"5217",n:"52 / 17",focus:52,brk:17,d:"52 minutes of real focus, then 17 fully away. Good for reading and essays."},
 {id:"deep",n:"Deep work",focus:90,brk:20,d:"One long 90 minute block for hard problem sets and test prep."},
 {id:"sprint",n:"Sprint",focus:15,brk:3,d:"15 minutes. For when starting is the hard part."},
 {id:"custom",n:"Custom",focus:0,brk:0,d:"Your own focus and break lengths."}];
/* what a "just 5 minutes" start runs on (js/study/five-minutes.js); not a chip you can pick */
const M_FIVE={id:"five",n:"Just 5",focus:5,brk:0};
function methodOf(id){if(id==="five")return M_FIVE;const m=METHODS.find(x=>x.id===id)||METHODS[0];if(m.id!=="custom")return m;const c=S.customM||{};return {...m,focus:Math.max(5,Math.min(180,+c.f||30)),brk:Math.max(0,Math.min(60,+c.b||5))}}
const focusMs=t=>methodOf(t&&t.method).focus*6e4;
