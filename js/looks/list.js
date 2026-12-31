/* Every look, in the order the days go through them: [key, name, headline font, Google font, page colour, two accents, card corners].
   Glass was the first day. Today's look comes from the date alone, so it's the same on every device and for both of you, and nothing is saved. */
const LOOKS=[["glass","Glass"],
 ["thunder","Thunder god",'"Dela Gothic One"',"Dela+Gothic+One","#16030a","#ff3b46","#fff3e2","2px"],
 ["watch","Watch","Italiana","Italiana&family=Jost:wght@300;400;500","#0c0a07","#e0b269","#f3dfb8","6px"],
 ["pop","Blast","Anton","Anton&family=Archivo:wght@700;800","#1a0500","#ff5a26","#ffd400","26px"],
 ["lotus","Lotus","Bellefair","Bellefair","#070309","#ff8fae","#ffc48a","24px"],
 ["waves","Gold screens",'"Shippori Mincho B1"',"Shippori+Mincho+B1:wght@400;600;700","#0d1622","#e6bd62","#8fbce0","3px"],
 ["chrome","Chrome","Unbounded","Unbounded:wght@300;500","#08060a","#ff9a5c","#8aa6ff","20px"],
 ["tiger","Tiger",'"Bodoni Moda"',"Bodoni+Moda:ital,opsz,wght@0,6..96,400..800;1,6..96,400..800","#0b0806","#ff8a2b","#f5e3cb","0px"],
 ["cluster","Night drive","Saira","Saira:wdth,wght@75..125,300..800","#07080c","#ff5a36","#ffffff","14px"],
 ["fog","Foggy window",'"Caveat Brush"',"Caveat+Brush","#0a0d16","#ffa24d","#9cc4ff","14px"],
 ["grove","Grove",'"Rozha One"',"Rozha+One&family=Alegreya:ital,wght@0,400;0,500;0,700;1,500","#0a1310","#f0b94f","#8fc7a2","16px"],
 ["deco","Brass doors",'"Poiret One"',"Poiret+One&family=Jost:wght@300;400;500","#0b0d0c","#d9ab57","#8fc4b4","0px"],
 ["thread","Thread","Fredoka","Fredoka:wght@500;600;700","#141f38","#ff8a6b","#ffc23d","12px"],
 ["shuttle","Launch day",'"Big Shoulders Display"',"Big+Shoulders+Display:wght@400;700;900","#050709","#ff6a2b","#bcd3e6","4px"],
 ["thief","Strawberry thief",'"Goudy Bookletter 1911"',"Goudy+Bookletter+1911","#0b1626","#f0705e","#c5cf96","12px"],
 ["light","Light","Marcellus","Marcellus","#060302","#ffb648","#ff9fb8","14px"],
 ["vinyl","Side A",'"Bricolage Grotesque"',"Bricolage+Grotesque:opsz,wght@12..96,300..800","#100a08","#ff5b35","#f4d9b0","18px"],
 ["dragon","Dragon",'"Shippori Mincho B1"',"Shippori+Mincho+B1:wght@400;600;700","#0c0c0d","#d9c9a4","#c65f45","2px"],
 ["burn","Burn",'"Special Elite"',"Special+Elite","#0b0604","#ff8a2b","#f0dfbe","3px"],
 ["race","Night race","Saira","Saira:wdth,wght@75..125,300..800","#05070d","#ff3d6e","#3fd8ff","6px"],
 ["flutter","Butterflies",'"IM Fell English"',"IM+Fell+English:ital@0;1","#0b0d12","#58a8ff","#f6c25b","20px"],
 ["balloon","Balloon","Fredoka","Fredoka:wght@500;600;700","#2a0616","#ff7aa8","#ffd166","28px"],
 ["rose","Rose window",'"UnifrakturMaguntia"',"UnifrakturMaguntia&family=Alegreya:wght@400;500;700","#07060c","#ff6a7d","#7ba4ff","10px"],
 ["aurora","Aurora","Jost","Jost:wght@200;300;400;500","#040d10","#7fe8b2","#f2a48e","20px"],
 ["flap","Flip board",'"Roboto Condensed"',"Roboto+Condensed:wght@400;700","#0c0c0e","#ffc62b","#ff8a5f","4px"],
 ["machine","Study machine","Doto","Doto:wght@600;900","#121110","#ff8a3d","#ffc692","10px"],
 ["garden","Garden clock","Gloock","Gloock","#0a100b","#ff9db1","#ffd67a","22px"],
 ["sand","Sand","Marcellus","Marcellus","#0f0a09","#ffab6b","#9db0ff","4px"],
 ["sierra","Sierra","Antonio","Antonio:wght@300;500;700","#0c0a0a","#ffbf73","#e9d9c4","4px"],
 ["objects","Objects","Gabarito","Gabarito:wght@400;600;800","#0e0e14","#ffb347","#a9b8ff","26px"],
 ["pins","Pins","Archivo","Archivo:wght@700;800","#0b0c10","#ff7a35","#ffb3a0","8px"],
 ["paint","Wet paint","Anton","Anton","#070708","#ff5f42","#ffb020","12px"],
 ["dive","Dive","Anton","Anton","#0c0204","#ff5a3c","#ffd9d0","0px"]];
const lwOf=k=>LOOKS.find(l=>l[0]===k);
/* Scene looks get their colours worked out from the page colour and two accents. Hidden from every theme list, like Glass, and named lw-* because Aurora and Lotus are themes too. */
for(const [k,name,,,bg,acc,acc2] of LOOKS)if(bg)Object.defineProperty(THEMES,"lw-"+k,{configurable:true,enumerable:false,value:{...customTheme({bg,acc,acc2}),name,g1:mixC(acc,bg,.45),on:"#0d0a0a",ok:"#7fe3a4",warn:"#ffd07a",late:"#ff8d8d"}});
const lwDaily=()=>!S.lw||S.lw==="daily";
const lwKey=(day=today())=>{if(!lwDaily()&&lwOf(S.lw))return S.lw;const n=LOOKS.length,d=Math.round((parseD(day)-parseD("2026-12-31"))/864e5);return LOOKS[((d%n)+n)%n][0]};
/* The theme the look of the moment wears. */
const lwTheme=()=>{const k=lwKey();return k==="glass"?k:"lw-"+k};
