/* Fakes for the barcode test: a camera pointed at a real drawn EAN-13 barcode, the reader files from node_modules, and Open Food Facts. */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const pkg = fileURLToPath(new URL("./node_modules/zxing-wasm/", import.meta.url));

/* runs in the page: code "" shows an empty table */
const camera = () => {
  const L = "0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011".split(" "), flip = s => s.replace(/./g, b => 1 - b), R = L.map(flip), G = R.map(s => [...s].reverse().join(""));
  const P = "LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL".split(" ");
  const bars = c => "101" + [...c.slice(1, 7)].map((d, i) => (P[+c[0]][i] === "L" ? L : G)[+d]).join("") + "01010" + [...c.slice(7)].map(d => R[+d]).join("") + "101";
  window.__cam = { code: "", live: 0, deny: false };
  navigator.mediaDevices.getUserMedia = async () => {
    if (__cam.deny) throw new DOMException("no", "NotAllowedError");
    const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const g = c.getContext("2d");
    const t = setInterval(() => {
      g.fillStyle = "#b9ae9d"; g.fillRect(0, 0, 1280, 720); if (!__cam.code) return;
      g.save(); g.translate(640, 360); g.rotate(.06 + Math.random() * .01); g.fillStyle = "#fff"; g.fillRect(-240, -130, 480, 260); g.fillStyle = "#1b1b1b";
      [...bars(__cam.code.padStart(13, "0"))].forEach((b, i) => { if (b === "1") g.fillRect(-190 + i * 4, -100, 4, 200); }); g.restore();
    }, 60);
    const st = c.captureStream(15), tr = st.getTracks()[0], stop = tr.stop.bind(tr); __cam.live++;
    tr.stop = () => { clearInterval(t); __cam.live--; stop(); };
    return st;
  };
};

/* products: {barcode: product} | gives back the list of web addresses asked for; set .status to fail */
export async function barcodeFakes(page, products) {
  const net = { asked: [], status: 0 }, cors = { "access-control-allow-origin": "*" };
  await page.evaluate(camera);
  await page.route(/cdn\.jsdelivr\.net\/npm\/zxing-wasm@3\.1\.9\/dist\//, r => {
    const f = new URL(r.request().url()).pathname.split("/dist/")[1];
    return r.fulfill({ headers: cors, contentType: f.endsWith(".js") ? "text/javascript" : "application/wasm", body: fs.readFileSync(pkg + "dist/" + f) });
  });
  await page.route(/openfoodfacts\.org\/api/, r => {
    const u = r.request().url(), p = products[u.match(/product\/(\d+)/)[1]]; net.asked.push(u);
    return r.fulfill({ headers: cors, status: net.status || (p ? 200 : 404), contentType: "application/json", body: JSON.stringify(p ? { status: 1, product: p } : { status: 0 }) });
  });
  return net;
}

export const COOKIE = "044000032029", SPREAD = "3017620422003", NEW = "012345678905";
export const products = {
  [SPREAD]: { product_name: "Spread", nutriments: { energy_100g: 2252, proteins_100g: 6.3, carbohydrates_100g: 57.5, fat_100g: 5 } },
};
products[COOKIE] = products["0" + COOKIE] = { product_name: "Choc <b>Cookies</b>", brands: "Crunchy, Other", serving_size: "3 cookies (34 g)", serving_quantity: "34", nutriments: { "energy-kcal_serving": 160, "energy-kcal_100g": 470.6, proteins_serving: 1, proteins_100g: 2.94, carbohydrates_serving: 25, carbohydrates_100g: 73.5, fat_serving: 7, fat_100g: 20.6 } };

/* small helpers the two barcode tests share */
export const tools = page => {
  const scan = async code => { await page.evaluate(c => { __cam.code = c; }, code); await page.click('[data-act="bcScan"]'); };
  return { scan, type: async code => { await scan(""); await page.fill("#bcCam input", code); await page.click("#bcCam .go"); },
    val: n => page.inputValue(`[data-form="barcode"] [name="${n}"]`), foods: () => page.evaluate(() => S.food.map(f => [f.date, f.name, f.kcal, f.p])),
    form: () => page.waitForSelector('[data-form="barcode"]', { timeout: 15000 }), cancel: () => page.click('[data-act="bcCancel"]') };
};
