/* A stand-in for the browser's on-device speech model. window.__hear(text) speaks; __w counts what's running. */
export const fakeModel = page => page.evaluate(() => {
    window.__w = { installs: 0, live: 0, cloud: 0, state: "downloadable" }; HW_SR.available = async o => o.processLocally ? __w.state : "unavailable"; HW_SR.install = async () => { __w.installs++; __w.state = "available"; return true; };
    HW_SR.prototype.start = function () { __w.live++; __w.r = this; this.onstart && this.onstart(); if (HW.rec === this && !this.processLocally) __w.cloud++; }; HW_SR.prototype.abort = function () { if (__w.r === this) { __w.live--; __w.r = null; } };
    window.__hear = t => __w.r && __w.r.onresult({ resultIndex: 0, results: [[{ transcript: t }]] });
});
