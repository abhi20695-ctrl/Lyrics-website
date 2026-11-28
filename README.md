# Lyrics Wellness

The website uses plain HTML, CSS, and JavaScript. There is no backend for bookings. The booking buttons open WhatsApp drafts for guests to send.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8000/.

## Convex hosting

1. Run `npm install`.
2. Run `npx convex dev --once` and sign in if prompted. Create a dedicated Lyrics Wellness project rather than choosing an unrelated app.
3. Run `npm run deploy`.
4. Open the public `.convex.site` URL printed by the deploy command and check the opening, catalogue, a WhatsApp draft, and the location section.

`npm run build` assembles the linked website files in `dist/`. The old client archive and local configuration are not included in the public build. Pushing to GitHub does not deploy the website.
