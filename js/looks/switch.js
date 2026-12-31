/* ---------- looks: which one is on, and its colours ----------
   A look's colours are a theme that never shows up in the theme lists (it isn't enumerable), so S.theme stays what you picked and comes
   back when the look goes off. */
const lwOn=()=>S.lw!=="off";
const lwKey=()=>"glass";
Object.defineProperty(THEMES,"glass",{enumerable:false,value:{name:"Glass",dark:1,fx:"glass",bg:"#1a0618",panel:"#2b0c26",panel2:"#3d1533",line:"#6b3354",ink:"#fff",mute:"#f0d3dc",red:"#ffb35c",blue:"#ff8fa8",g1:"#c22a5a",hi:"#4a1638",core:"#56203f",track:"#4b1c38",sun1:"#ffe3b8",sun2:"#ff8a3d",hill:"#7a2148",on:"#2a0716",ok:"#8af0b4",warn:"#ffd27a",late:"#ff8d8d"}});
/* the look's typeface, fetched only once a look is on */
function lwFont(){if(document.getElementById("lwFont"))return;const l=document.createElement("link");l.id="lwFont";l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&display=swap";document.head.append(l);
  l.onload=()=>document.fonts?.load("800 90px Archivo").then(()=>{try{lwWord(true)}catch(e){}}).catch(()=>{})}
