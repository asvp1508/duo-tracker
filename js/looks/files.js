/* The looks: one design over the whole app (Dec 31). js/load.js slots them in twice: LOOK_ART before the backgrounds start,
   LOOK_UI after the clean layout. S.lw: unset or "daily" = a new look every day,
   a key = always that one, "off" = back to the layout and theme you had. A look's own scene is js/looks/s/<key>.js, css/looks/<key>.css and
   img/looks/<key>/, fetched only on its day (js/looks/scene.js). */
const LOOK_ART=["switch","list","glass-shader","glass-draw"].map(f=>"looks/"+f);
const LOOK_UI=["big-word","scene-data","scene-kit","scene-paint","scene","back","stage","stage-today","hello"].map(f=>"looks/"+f).concat("wiring/looks");
