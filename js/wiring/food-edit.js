/* ---------- wiring: editing a logged food (Dec 27) ---------- */
Object.assign(ACT,{
  foodFix:id=>feOpen(id),
  foodFixCancel:()=>{ui.foodFix="";render()},
});
FORMS.foodFix=f=>feSave(f);
