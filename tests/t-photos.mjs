/* Chat photos (back Dec 19): pick, shrink, send into my own parts folder, show, open full screen, buddy's photo shows */
import { openApp, goTab, check, ME, BUD } from "./harness.mjs";

/* A small real JPEG (90x120) for my duo's photo. */
const JPG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAoHBwgHBgoICAgLCgoLDhgQDg0NDh0VFhEYIx8lJCIfIiEmKzcvJik0KSEiMEExNDk7Pj4+JS5ESUM8SDc9Pjv/2wBDAQoLCw4NDhwQEBw7KCIoOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozv/wAARCAB4AFoDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDraKKK+dPoAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKa8iRjdI6oOmWOKrnUrNSQZhx6KT/AEraFCrU+CLfojOdWnD45JerLVFRRXUE2PLlViegzz+VS1EoSg7SVmVGUZK8XcKKKKgoKKKKACiiigAqjqGoC2HlxkGU/wDjtWLu4FtbtKcZHCg9zXNkliWYkk8knvXt5VgI126lT4V+LPJzLGOivZw3f4DpJZJn3yOWb1NMoor65JRVkfMNtu7CtCy1SSJwk7F4z3PJX/Gs+isa+Hp14clRX/roa0a9SjLmgzqgQwDKQQeQR3paytHufvWzH/aTP6j/AD71q18Ni8PLDVXTZ9hhq6r0lNBRRRXKdAUUUUAZmtuRHFHxhiT+X/66x62NaTMMUmfusVx9f/1Vj19tlFvqkbef5nyWZ3+tSv5fkFFFFeoecFFFFAFixcx3sLDHLAc+/H9a6OucsE8y+hXOMNu/Ln+ldHXyme29tHvb9T6XJ7+yl2v+gUUUV4B7IUUUUARzwrcQPE3Rh19D2rmpI3ico6lWXqDXU1VvrFLtMjCyL91v6GvYyvHrDScJ/C/wf9bnl5hgnXjzw+Jfic9RU1xaTWxxKhA7MOQahr6+E4zjzRd0fMShKD5ZKzCinKjOwVFLMegAya1LLSWDiS5AwOiZzz71hicXSw0eab+XVm1DDVK8rQXz6D9ItTGjTuCC/C59PX8f6VpUUV8PicRLEVXUl1Pr6FGNCmqcegUUUVzmwUUUUAFFFFABURtrdiWaCMk8klBzUtFVGco/C7EyjGW6GqiooVFCqOgAwKdRRSbbd2UlbRBRRRSAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKAP/Z";

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("send a photo", async () => {
    const { page, errors, done } = await openApp({ mine: {}, theirs: {} });
    await goTab(page, "chat"); await page.waitForTimeout(400);
    check(await page.$("#chatPic"), "Chat has a photo button");
    /* a big noisy 3000x2000 photo, made in the page, so shrinking has real work to do */
    const buf = await page.evaluate(async () => { const c = document.createElement("canvas"); c.width = 3000; c.height = 2000; const g = c.getContext("2d");
      const im = g.createImageData(3000, 2000); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = (i / 4) % 3000 / 12; im.data[i + 1] = Math.random() * 255; im.data[i + 2] = 120; im.data[i + 3] = 255; } g.putImageData(im, 0, 0);
      const b = await new Promise(r => c.toBlob(r, "image/png")); return [...new Uint8Array(await b.arrayBuffer())]; });
    await page.setInputFiles("#chatPic", { name: "beach.png", mimeType: "image/png", buffer: Buffer.from(buf) });
    await page.waitForSelector(".picbar img", { timeout: 15000 });
    await page.fill("#chatIn", "look at this");
    await page.click('form[data-form="chat"] button.go'); await page.waitForTimeout(800);
    const st = await page.evaluate(() => { const out = {}; for (const [k, v] of window.__store) if (/parts\/(ph-|chat)/.test(k)) out[k] = v; return out; });
    const ph = Object.entries(st).find(([k]) => /people\/uMe\/parts\/ph-/.test(k));
    check(ph, "The photo is stored in my own parts folder");
    check(ph && ph[1].d.length <= 400e3 && Math.max(ph[1].w, ph[1].h) <= 1280 && ph[1].json === "[]", "It's shrunk (≤1280px, ≤400 KB) and marked as not app data");
    const chat = st["people/uMe/parts/chat"], m = chat && chat.m[chat.m.length - 1];
    check(m && m.i && m.x === "look at this" && !m.i.d, "The chat message only carries the size + caption");
    check(await page.$("#chatLog .pic img"), "The photo shows in chat");
    check(!(await page.$(".picbar")), "The ready-to-send bar clears after sending");
    await page.click("#chatLog .pic"); await page.waitForSelector("#picView img");
    check(/look at this/.test(await page.textContent("#picView")), "Tapping opens it full screen with the caption");
    await page.keyboard.press("Escape"); check(!(await page.$("#picView")), "Escape closes it");
    const saved = await page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));
    check(!JSON.stringify(saved).includes("base64"), "Photo data isn't put into my main save");
    await page.screenshot({ path: "/tmp/ph-laptop.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("buddy's photo + old photo", async () => {
    const t = Date.now() - 6e4;
    const extra = {
        [`people/${BUD.uid}/parts/chat`]: { json: "[]", read: 0, m: [
          { id: "old1", t: t - 864e5 * 8, x: "", i: { w: 4, h: 3 } },
          { id: "p1", t, x: "", i: { w: 90, h: 120 } } ] },
        [`people/${BUD.uid}/parts/ph-p1`]: { json: "[]", d: JPG, w: 90, h: 120, t },
    };
    const { page, errors, done } = await openApp({ mine: {}, theirs: {}, extra, viewport: { width: 390, height: 844 } });
    await goTab(page, "chat"); await page.waitForTimeout(800);
    check(await page.$('#chatLog [data-pic="p1"] img'), "My duo's photo shows");
    check(/Photo deleted/.test(await page.textContent('#chatLog [data-pic="old1"]')), "A photo whose file is gone says so instead of breaking");
    await page.screenshot({ path: "/tmp/ph-phone.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
