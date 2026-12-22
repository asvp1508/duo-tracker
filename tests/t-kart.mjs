/* Krishna stage art: Arjun gets his 7-stage set, Durham (either account) gets hers, anyone else keeps the original art.
   Every stage picture loads, and the moon (top of the picture) stays on screen. Set KSHOTS=dir to save screenshots. */
import { openApp, check } from "./harness.mjs";
import { useArt } from "./krishna-people.mjs";
const who = [["a@example.com", "a", 7], ["d@example.com", "d", 7], ["d2@example.com", "d", 7], ["someone@example.com", "-", 5]];
const show = (page, r) => page.evaluate(async ([r]) => {
  document.getElementById("kt")?.remove();
  const el = document.createElement("div"); el.id = "kt"; el.className = "focus"; el.innerHTML = "<canvas></canvas>"; document.documentElement.appendChild(el);
  startBloom(el.querySelector("canvas"), { cy: .5, size: .17, stem: .55, rise: () => r });
  for (let n = 0; n < 80; n++) { await new Promise(f => setTimeout(f, 50)); const im = [...el.querySelectorAll(".kart img")].find(i => +i.style.opacity > .5); if (im && im.complete && im.naturalWidth) { await new Promise(f => setTimeout(f, 900)); return { src: im.getAttribute("src"), top: im.getBoundingClientRect().top, on: el.isConnected, z: getComputedStyle(el).zIndex + "/" + getComputedStyle(el).position }; } }
  return null;
}, [r]);
export default async function run() {
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) for (const [email, set, stages] of who) {
    const { page, errors, done } = await openApp({ as: { uid: "uMe", email, name: "T" }, viewport: vp });
    try {
      await useArt(page);
      for (let s = 0; s < stages; s++) {
        const r = stages === 1 ? 1 : s / (stages - 1), got = await show(page, r);
        check(got && got.src.includes("k" + set) && got.top >= -1, `${email} ${vp.width}px stage ${s + 1}: ${got?.src} on screen (top ${got && Math.round(got.top)}, ${got && got.on} ${got && got.z})`);
        if (process.env.KSHOTS && vp.width > 400 || process.env.KSHOTS && s === stages - 1) await page.screenshot({ path: `${process.env.KSHOTS}/${set === "-" ? "old" : set}-${vp.width}-${s + 1}.png` });
      }
      check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
    } finally { await done(); }
  }
}
