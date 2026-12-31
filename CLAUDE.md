# CLAUDE.md

Rules for working in this repo.

## 1. Split files by purpose

Files should be split according to their purpose, with each file having a max of 600 words. Split files effectively.

- One file, one job. Group code by what it does (for example a feature, a tab, a shared helper, styles), not by when it was written.
- No file goes over 600 words. If a change would push a file past that, split it first.
- Split along real boundaries so each piece makes sense on its own. Don't cut a file in half just to get under the limit.
- Give each file a name that says what's in it.
- This applies to new files and to any file you edit, including this one.
- `tests/t-file-sizes.mjs` checks the limit on every pull request.

## How the app is laid out

- `index.html` is only the page shell: the Firebase config, the stylesheets and `js/load.js`.
- `css/` holds the styles. They load in the order listed in `index.html`, and later files win, so keep that order.
- `js/` holds the app code, one folder per area (`chat/`, `dharma/`, `study/`, `views/`, `themes/` and so on).
- `js/load.js` lists every script in the order it runs. All scripts share one global scope, so code that runs straight away (not inside a function) can only use what an earlier file defined. A new script file has to be added to that list in the right place. Skills has its own list, `js/skills/files.js`. So does Goals, `js/goals/files.js`, and Krishna, `js/krishna/files.js`, slotted in before `js/coach/` (he is what the Coach tab became: `js/krishna/` is who he is, `js/coach/` is the chat and what it can do).
- `js/looks/` is the look over the whole app (Glass): `files.js` has two lists, one before the backgrounds start and one after the clean layout. `list.js` is the table of looks, one a day by the date; each one's picture is `js/looks/s/<key>.js` (the older ones share `kit.js` and `gl.js`) with `css/looks/<key>.css` and `img/looks/<key>/`, fetched only when it's shown. `S.lw` is "off" for the layout and theme from before.
- `js/wiring/` hooks each batch of features into the tabs (wrapping `V.*` views, adding to `ACT` and `FORMS`). Keep these after the features they wire up.
- `sw-app.js` keeps the js and css of the live version on the device, so opening the app only asks the server for the page. A deploy (new `Last-Modified` stamp) fetches everything fresh.
- `js/sync/sign-in.js` runs last and starts Firebase sign-in, so the whole app is loaded before any data arrives.
- Tests: `cd tests && npm i && npx playwright install chromium && node run.mjs` (or `node run.mjs <name>` for one test file).
