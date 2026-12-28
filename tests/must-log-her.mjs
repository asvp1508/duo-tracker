/* Steps for the "log every day" tests: make the test user the one it's for, and list what it asks for */
export const her = page => page.evaluate(() => { KWHO[kwHash(authUser.email.toLowerCase())] = "d"; rfSeen = Date.now() - 1e5; render(); });
export const due = page => page.evaluate(() => mlDue().map(x => x.k + ":" + x.d.slice(8) + ":" + x.t));
export const sheet = page => page.$("#mlSheet");
