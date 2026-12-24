/* ---------- AI spotter: the lifts it knows ----------
   a: the joint angle that makes the rep. from = where it rests, to = full range (degrees). A rep counts once it gets `need` of the way.
   view: how to stand. ok(f): is the person in position at all (so walking around never counts). lower: "in" if the first half of the
   rep is the lowering half (squat, push-up), "out" if it's the second half (press, curl).
   short: said when a counted rep missed full range. slips: [id, shown and spoken, joints to tint, test(f, rep)]; a slip has to last a
   few frames before it's called. f comes from spFeatures (pose-maths.js). Angles are what a phone on the floor can see: it
   can't see a rounded back or knees caving in from the side, and the card says so. */
const upright=f=>f.lean<62,handsUp=k=>f=>f.lean<45&&f.reach>k;
const LEGJ=["hip","knee","ankle"],ARMJ=["shoulder","elbow","wrist"];
const SP_MOVES={
  "Squat":{ic:"🦵",a:"knee",from:165,to:100,need:.62,view:"side",joints:LEGJ,see:["shoulder",...LEGJ],ok:upright,lower:"in",short:"Go deeper",
    slips:[["chest","Chest up",["shoulder","hip"],f=>f.lean>50]]},
  "Deadlift":{ic:"🏋️",a:"hip",from:165,to:100,need:.6,view:"side",joints:["shoulder","hip","knee"],see:["shoulder",...LEGJ,"wrist"],ok:f=>f.lean<100,lower:"in",short:"Hinge lower",
    slips:[["arms","Keep your arms straight",ARMJ,f=>f.elbow<135]]},
  "Romanian deadlift":{ic:"🏋️",a:"hip",from:165,to:105,need:.6,view:"side",joints:["shoulder","hip","knee"],see:["shoulder",...LEGJ],ok:f=>f.lean<105,lower:"in",short:"Push your hips further back",
    slips:[["knees","Less knee bend, hips back",LEGJ,f=>f.knee<118]]},
  "Lunges":{ic:"🚶",a:"kneeMin",from:160,to:100,need:.6,view:"side",joints:LEGJ,see:["shoulder",...LEGJ],ok:upright,lower:"in",short:"Drop your back knee lower",
    slips:[["chest","Stay tall",["shoulder","hip"],f=>f.lean>35]]},
  "Push-ups":{ic:"💪",a:"elbow",from:155,to:95,need:.6,view:"side",joints:ARMJ,see:["shoulder","elbow","wrist","hip","ankle"],ok:f=>f.lean>42,lower:"in",short:"Chest closer to the floor",
    slips:[["sag","Hips are sagging",["shoulder","hip","ankle"],f=>f.line<158&&f.sag>0],["pike","Hips down",["shoulder","hip","ankle"],f=>f.line<150&&f.sag<0]]},
  "Overhead press":{ic:"🙌",a:"elbow",from:80,to:160,need:.65,view:"front",joints:ARMJ,see:["shoulder","elbow","wrist","hip"],ok:handsUp(-.15),lower:"out",short:"Lock out at the top",
    slips:[["even","One side is lagging",ARMJ,f=>f.uneven>.28],["back","Don't lean back",["shoulder","hip"],f=>f.lean>18]]},
  "Bicep curl":{ic:"💪",a:"elbow",from:150,to:55,need:.65,view:"side",joints:ARMJ,see:["shoulder","elbow","wrist","hip"],ok:f=>f.lean<40&&f.raise<75,lower:"out",short:"Curl all the way up",
    slips:[["elbow","Pin your elbows",["shoulder","elbow"],f=>f.raise>42],["swing","Stop swinging",["shoulder","hip"],(f,r)=>r.swing>12]]},
  "Lateral raise":{ic:"🤸",a:"raise",from:22,to:80,need:.68,view:"front",joints:["hip","shoulder","elbow"],see:["shoulder","elbow","wrist","hip"],ok:f=>f.lean<30,lower:"out",short:"Up to shoulder height",
    slips:[["high","Stop at shoulder height",["shoulder","elbow"],f=>f.raise>112],["swing","Stop swinging",["shoulder","hip"],(f,r)=>r.swing>12]]},
  "Pull-ups":{ic:"🧗",a:"elbow",from:150,to:60,need:.68,view:"front",joints:ARMJ,see:["shoulder","elbow","wrist","hip"],ok:handsUp(-.35),lower:"out",short:"Chin over the bar",hang:"Straighten your arms at the bottom",slips:[]},
};
const SP_VIEW={side:"Prop your phone at hip height, 6 to 8 feet away, and stand sideways to it.",front:"Prop your phone at chest height, 6 to 8 feet away, and face it (or face away)."};
