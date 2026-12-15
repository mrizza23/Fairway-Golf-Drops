# Fairway Drops — App Store & Google Play Publishing Guide

Everything is set up. The last step — turning the app into store-ready files and submitting — must be done on your computer because Apple and Google require their own software for final builds.

---

## Part 1 — One-time setup (about 30 minutes total, mostly waiting)

### What you need

1. **A Mac** — required only for the iPhone version. Google Play can be done on any computer.
2. **Apple Developer account** — $99/year at https://developer.apple.com
3. **Google Play Developer account** — one-time $25 at https://play.google.com/console

### Get this project onto your Mac

Download the project (Download or Export in Bolt) and unzip it, then open a terminal in the project folder and run:

```
npm install
npm run build
npx cap sync
```

---

## Part 2 — Android (Google Play) — works on any computer

1. Install Android Studio (free) from https://developer.android.com/studio
2. In the project folder, run:
   ```
   npx cap open android
   ```
   Android Studio opens.
3. In Android Studio: **Build → Generate Signed App Bundle → Create new keystore**. Save the keystore file somewhere safe forever — losing it means you can never update your app again. Fill in a password and your name.
4. Choose **release**, finish, and you get a file called `app-release.aab`.
5. Go to https://play.google.com/console → **Create app** → fill in the listing (name, description, screenshots — use your phone to take them from the preview, 2–8 screenshots needed) → upload the `.aab` under **Production**.
6. Complete the content questionnaire (ratings, data safety). You'll declare that the app collects account info and has user-generated content.
7. Submit. Google typically reviews within 1–7 days.

---

## Part 3 — iPhone (App Store) — requires a Mac

1. Install Xcode (free) from the Mac App Store.
2. In the project folder, run:
   ```
   npx cap open ios
   ```
   Xcode opens.
3. Click the project name in the left sidebar → **Signing & Capabilities** → select your Apple Developer team. Xcode handles code signing automatically.
4. Change the destination device to **Any iOS Device (arm64)**, then **Product → Archive**.
5. In the window that appears, click **Distribute App → App Store Connect → Upload**.
6. Go to https://appstoreconnect.apple.com → **My Apps → +** → fill in the listing: name, description, keywords, privacy policy URL, and screenshots for each iPhone size (Xcode can export these, or capture from the preview).
7. Submit for review. Apple typically reviews within 1–3 days.

---

## Part 4 — What Apple will ask about (important)

Your app is a "loot box" style product. Apple has rules about paid random rewards:

- **In-app purchase rule**: if users buy packs with real money inside the app, Apple requires those purchases to go through Apple's billing (they keep ~15–30%), not a card form. Our current version uses a **demo wallet with no real money**, which avoids this — but before charging real money you'll need to switch purchases to Apple's in-app purchase system on iOS.
- **Odds disclosure**: you already show exact drop rates for every prize — that satisfies the transparency requirement. Keep it.
- **Sweepstakes/lottery question**: Apple may ask whether packs are gambling. Your positioning (every pack wins a physical prize with published odds, prizes shipped to the buyer) is much closer to e-commerce than gambling — say exactly that in your App Review notes.

Consider having a lawyer review the sweepstakes question before you charge real money. It's the single biggest risk area for this business model.

---

## Part 5 — Before you charge real money

- Replace the demo "Add funds" button with real payments: Stripe (web/Android) + Apple in-app purchases (iOS).
- Turn off the automatic $250 welcome balance in the database.
- Add a Privacy Policy and Terms of Service URL to the store listings (required by both stores).

---

## Everyday workflow after setup

Any time you change the app and want a new version on the stores:

```
npm run mobile:build        # bundles latest app into native projects
npx cap open android        # then build + upload from Android Studio
npx cap open ios            # then archive + upload from Xcode
```

Bump the version number in `package.json` (and in Xcode/Android Studio) before each submission.
