/* The Goals files, in the order they run. js/load.js slots them in where the old Goals tab was.
   sources = what Duo can count by itself, value = where a goal stands, pace = are you on track, card/history/tab = what you see. */
const GOL_FILES=["sources","value","log","steps","rates","pace","history","ideas","form-parts","form","form-save","card","duo-goals","pins","goals-tab"].map(f=>"goals/"+f);
