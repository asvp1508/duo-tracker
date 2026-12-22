/* Krishna on Today: him in front and in his own colours, the scene around him in the theme, the dots behind him, no sky colour over him. */
import { openApp, goTab, check } from "./harness.mjs";
import { useArt } from "./krishna-people.mjs";
export default async function run() {
  for (const [email, src] of [["a@example.com", "ka-hero"], ["d@example.com", "kd7"], ["x@example.com", "k-hero"]]) {
    const { page, errors, done } = await openApp({ as: { uid: "uMe", email, name: "T" } });
    try {
      await useArt(page); await page.evaluate(() => render());
      await page.waitForFunction(s => HK.src.includes(s), src);
      await page.waitForSelector(".hk-fig.on"); await page.evaluate(() => { HK.fig.dataset.kept = 1; render(); }); await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const h = document.getElementById("hero"), kids = [...h.children], at = s => kids.findIndex(e => e.matches(s)), im = h.querySelector(".hk-fig");
        const c = document.getElementById("heroSky"), px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let a = 0; for (let i = 3; i < px.length; i += 4) a += px[i];
        return { src: HK.src, order: [at("#heroSky"), at(".hk-scene"), at("#heroCv"), at(".hk-fig")], tall: Math.abs(im.getBoundingClientRect().height - h.clientHeight) < 2, sky: a / (px.length / 4) / 255 };
      });
      check(r.src.includes(src), `${email} gets ${r.src}`);
      check(r.order.every((v, i, o) => v >= 0 && (!i || v > o[i - 1])), "Order is sky, scene, dots, Krishna (" + r.order + ")");
      check(await page.$("#hero .hk-fig[data-kept]"), "A redraw of Today reuses the painted picture");
      check(r.tall, "The picture fills the height of the card");
      check(r.sky < .2, "The live sky leaves the card see-through (" + r.sky.toFixed(3) + ")");
      await goTab(page, "settings"); await page.click('[data-act="heroK"]'); await goTab(page, "today");
      check(!(await page.$(".hk-fig")) && await page.$("#heroCv"), "Hiding Krishna leaves just the dots");
      check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
    } finally { await done(); }
  }
}
