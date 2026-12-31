/* The looks: one design over the whole app (Dec 31). js/load.js slots them in twice: LOOK_ART before the backgrounds start,
   LOOK_UI after the clean layout. S.lw: unset = Glass, "off" = back to the layout and theme you had. */
const LOOK_ART=["switch","glass-shader","glass-draw"].map(f=>"looks/"+f);
const LOOK_UI=["big-word","stage","stage-today","hello"].map(f=>"looks/"+f).concat("wiring/looks");
