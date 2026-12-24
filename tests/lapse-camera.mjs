/* Shared by the study timelapse tests: Chromium's fake camera (harness.mjs turns it on) */
export const film = async page => {
  await page.click('[data-act="lpSet"]'); await page.waitForFunction(() => { const v = document.querySelector(".lpprev"); return v && v.videoWidth > 0; });
};
export const pics = (page, n) => page.waitForFunction(n => LP.on && LP.on.keys.length >= n, n, { timeout: 20000 });
