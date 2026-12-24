/* ---------- wiring: one camera feature at a time ----------
   Hand control and head control stay on while you move around the app. Many phones can only run one camera, so both
   let go of it before the page scanner, copy text, the barcode scanner or the one-second camera starts. */
{const free=()=>{nodStop();hgStop()};
  {const s=scnCamStart;scnCamStart=function(){free();return s.apply(this,arguments)}}
  {const s=ctCamStart;ctCamStart=function(){free();return s.apply(this,arguments)}}
  {const s=bcStart;bcStart=function(){free();return s.apply(this,arguments)}}
  {const s=camStream;camStream=function(){free();return s.apply(this,arguments)}}}
