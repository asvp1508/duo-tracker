/* Draw in the air: draw with the mouse, spin, undo, send as a chat photo with its lines, and open it again */
import { openApp, goTab, check } from "./harness.mjs";

export default async function () {
  const { page, errors, done } = await openApp({ mine: {}, theirs: {} });
  const E = f => page.evaluate(f), stored = () => E(() => [...window.__store].filter(([k]) => /uMe\/parts\/(ph-|chat)/.test(k)));
  const line = async (x, y) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 150, y + 60, { steps: 12 }); await page.mouse.move(x + 260, y - 40, { steps: 12 }); await page.mouse.up(); };
  try {
    await goTab(page, "chat"); await page.click("[data-act=airOpen]");
    await line(450, 300); await page.click('.aircols [data-id="2"]'); await line(500, 420);
    check(await E(() => AIR.lines.length === 2 && AIR.lines[1].c === 2), "Dragging draws lines in the picked colour");
    check(await E(() => { const z = AIR.lines[0].p.map(p => p[2]); return Math.max(...z) - Math.min(...z) > .1; }), "A line has depth, not just a flat shape");
    check(await E(() => { airDraw(AIR); const g = AIR.cv.getContext("webgl2"), b = new Uint8Array(4 * AIR.cv.width * AIR.cv.height); g.readPixels(0, 0, AIR.cv.width, AIR.cv.height, g.RGBA, g.UNSIGNED_BYTE, b); let n = 0; for (let i = 0; i < b.length; i += 4) if (b[i] > 200) n++; return n > 500; }), "The light is really on the screen");
    const dot = await E(() => { const p = AIR.lines[0].p[0], t = airTurn(p, AIR.yaw, AIR.pitch), s = Math.min(AIR.w, AIR.h) * AIR.zoom * AIR_LENS / (AIR_FAR - t[2]); return [AIR.w / 2 + t[0] * s, AIR.h / 2 - t[1] * s]; });
    check(Math.hypot(dot[0] - 450, dot[1] - 300) < 2, "The line starts exactly where I pressed");
    await page.click("[data-act=airWipe]"); await page.keyboard.press("Control+z");
    check(await E(() => AIR.lines.length === 2), "Undo brings back a cleared drawing");
    await page.click("[data-act=airSpin]"); await line(500, 300);
    check(await E(() => AIR.lines.length === 2 && Math.abs(AIR.yaw) > .5), "In Spin mode a drag turns it instead of drawing");
    await page.keyboard.press("Escape"); check(!(await page.$("#airDraw")) && !(await stored()).some(([k]) => /ph-/.test(k)), "Closing saves nothing online");
    await page.click("[data-act=airOpen]"); check(await E(() => AIR.lines.length === 2), "The drawing is still there when I come back");
    await page.click("[data-act=airSend]"); await page.waitForSelector("#chatLog .pic.air3d img");
    const st = await stored(), ph = st.find(([k]) => /ph-/.test(k)), chat = st.find(([k]) => /chat$/.test(k))[1], m = chat.m[chat.m.length - 1];
    check(ph && /^data:image\/jpeg/.test(ph[1].d) && ph[1].d.length + ph[1].g.length < 15e4, "It's stored once, as a small picture plus its lines");
    check(m.i && m.i.g === 1 && !m.i.d && JSON.stringify(m).length < 200, "The chat message itself stays tiny");

    await page.click("#chatLog .pic"); await page.waitForSelector("#airDraw");
    check(await E(() => AIR.view && AIR.lines.length === 2 && AIR.play != null), "Tapping it opens it in 3D and replays it");
    await page.keyboard.press("Escape");
    const back = await E(() => { const L = [{ c: 1, p: [[0, 0, 0], [1, -1.5, .5]] }], b = airUnpack(airPack(L)); return Math.max(...b[0].p.flatMap((p, i) => p.map((v, j) => Math.abs(v - L[0].p[i][j])))); });
    check(back < .001, "Lines come back the same after sending");
    check(await E(() => ["", "{}", "[[1]]", '[["x","!!"]]', 5, null].every(g => airUnpack(g) === null)), "A broken drawing is refused, not a crash");
    check(!errors.length, "no errors" + errors.join("\n"));
    return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
