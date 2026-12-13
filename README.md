# Duo Tracker

A tracker for two friends: study timers and "what to study first", calendar for tests and due dates, to-dos, food and water, gym progress, sleep, time tracking, daily skill streaks, goals, and a side-by-side Duo scoreboard with nudges.

- Sign-in: Google (Firebase Authentication)
- Data: Cloud Firestore, one space per person under `people/<uid>`
- Hosting: GitHub Pages (https://asvp1508.github.io/duo-tracker/) and Firebase Hosting (https://duo-tracker-5dca7.web.app), both from `main`

## Setup
1. Firebase console: turn on Google sign-in, create a Firestore database.
2. Paste `firestore.rules` into Firestore → Rules, with your Gmail addresses filled in, and publish.
3. Add `asvp1508.github.io` under Authentication → Settings → Authorized domains.
4. Firebase Hosting auto-deploy: in Google Cloud → IAM → Service accounts, make an account with the roles Firebase Hosting Admin and API Keys Viewer, create a JSON key, and save the whole file as the repo secret `FIREBASE_SERVICE_ACCOUNT`. Every push to `main` then also ships to Firebase (`.github/workflows/firebase-hosting.yml`).
