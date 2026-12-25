/* Chat: links and their previews, GIFs with a fake GIPHY */
import { openApp, goTab, check } from "./harness.mjs";
import { chatDocs, myChat } from "./chat-seed.mjs";
const text = (page, q) => page.evaluate(q => (document.querySelector(q) || {}).textContent || "", q);

export default async function () {
  const { page, errors, done } = await openApp({ extra: chatDocs(), theirs: { nick: "Dhiya" } });
  const asked = [], json = o => ({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(o) });
  try {
    await page.route(/noembed\.com/, r => { asked.push(r.request().url()); return r.fulfill(json({ title: "Lo-fi <b>beats</b>", provider_name: "YouTube", author_name: "Lofi Girl", thumbnail_url: "https://i.ytimg.com/x.jpg" })); });
    await page.route(/api\.microlink\.io/, r => { asked.push(r.request().url()); return r.fulfill(json({ status: "success", data: { title: "A long read", publisher: "The Site", image: { url: "javascript:alert(1)" } } })); });
    const gif = i => ({ title: "Cat " + i, images: { fixed_width: { webp: `https://media1.giphy.com/s${i}.webp`, width: "200", height: "150" }, downsized: { url: i === 2 ? "https://evil.example.com/x.gif" : `https://media1.giphy.com/m${i}.gif`, width: "400", height: "300" } } });
    await page.route(/api\.giphy\.com/, r => { asked.push(r.request().url()); return /api_key=G{32}/.test(r.request().url()) ? r.fulfill(json({ data: [1, 2, 3].map(gif) })) : r.fulfill({ status: 401, headers: { "access-control-allow-origin": "*" }, body: "{}" }); });
    await goTab(page, "chat");
    const send = async t => { await page.fill("#chatIn", t); await page.click(".chatbar .go"); await page.waitForTimeout(200); };
    await send("https://www.youtube.com/watch?v=jfKfPfyJRdk&list=a"); let d = await myChat(page), id = d.m.at(-1).id;
    check(d.lp[id].t === "Lo-fi <b>beats</b>" && /Lo-fi <b>beats<\/b>/.test(await text(page, `[data-mid="${id}"] .lcard`)) && !(await page.$(`[data-mid="${id}"] .bt`)), "A link becomes a card with its title, not a long address");
    await send("read (https://example.com/a_long/page)."); d = await myChat(page); id = d.m.at(-1).id;
    check(d.lp[id].t === "A long read" && d.lp[id].i === "" && await page.evaluate(id => document.querySelector(`[data-mid="${id}"] .bt a`).href, id) === "https://example.com/a_long/page", "Other sites too, and an unsafe picture address is dropped");
    const n = asked.length; await send("https://docs.google.com/document/d/secret/edit"); check(asked.length === n && /Google Doc/.test(await text(page, "#chatLog .msg.me:last-child .lcard")), "Google Docs links aren't sent to anyone");

    await page.click("[data-act=chatPlus]"); await page.click('[data-act=trayOpen][data-id="gifs"]'); check(/free key/.test(await text(page, "#chatTray")), "GIFs explain the one-time key");
    await page.fill("#gifK", "B".repeat(32)); await page.click("[data-act=gifSave]"); await page.waitForTimeout(150); check(/isn't right/.test(await text(page, "#gifErr")), "A wrong key says so");
    await page.fill("#gifK", "G".repeat(32)); await page.click("[data-act=gifSave]"); await page.waitForSelector(".gifgrid button"); check(await page.locator(".gifgrid button").count() === 2, "GIFs show, only from GIPHY's own servers");
    await page.fill("#trayQ", "cat"); await page.waitForTimeout(650); check(/q=cat/.test(asked.at(-1)), "Search asks for what I typed"); await page.locator(".gifgrid button").first().click(); await page.waitForTimeout(100);
    d = await myChat(page); check(d.m.at(-1).g.u === "https://media1.giphy.com/m1.gif" && await page.$("#chatLog .pic.gif img"), "A GIF sends as just its address");

    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
