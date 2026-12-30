/* ---------- wiring: the alert for a new note (js/notify/note-alert.js) ---------- */
{const was=render;render=function(){was.apply(this,arguments);cnPaint()}}
/* runs each time something of your duo's arrives, on tabs that don't redraw for it too */
{const was=takeDuoLogs;takeDuoLogs=function(){was.apply(this,arguments);cnPaint()}}
ACT.cnOpen=id=>cnOpen(id);
