function change(fn,msg){last=JSON.stringify(S);fn();try{trashDiff(last)}catch(e){}save();render();if(msg)toast(msg,true);setTimeout(gAuto,1200)}
function toast(m,undo){const t=document.getElementById("toast");document.getElementById("toastMsg").textContent=m;document.getElementById("undo").style.display=undo?"":"none";t.style.display="flex";clearTimeout(toast.t);toast.t=setTimeout(()=>t.style.display="none",5000)}
document.getElementById("undo").onclick=()=>{if(last){S=fix(JSON.parse(last));last=null;save();render()}document.getElementById("toast").style.display="none"};
