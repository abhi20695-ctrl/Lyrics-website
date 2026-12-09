# Lyrics Wellness

The website uses plain HTML, CSS, and JavaScript. There is no backend for bookings. The booking buttons open WhatsApp drafts for guests to send.

## Local preview

Run `python -m http.server 8000 --bind 127.0.0.1` in this folder and open http://127.0.0.1:8000/.

## Publishing

The live site at https://lyricswellness.com is hosted on the Hostinger VPS (`72.61.226.179`).

**Automatic:** every push to `main` on GitHub publishes the site through the `Deploy website` GitHub Action ([.github/workflows/deploy.yml](.github/workflows/deploy.yml)). It can also be run by hand from the repository's **Actions** tab. It uses the repository secret `VPS_DEPLOY_KEY`, a deploy-only SSH key that the VPS restricts to `/usr/local/bin/lyricswellness-deploy`, so it can replace the website files but cannot open a shell.

**Manual:** run

```
npm run deploy:vps
```

This builds the site into `dist/` and uploads it to the VPS. It needs the SSH key `~/.ssh/hk_vps_ed25519`.

`npm run build` assembles only the linked website files in `dist/`. The old client archive and local configuration are not included in the public build.

### How the VPS is set up

- **Site files:** `/root/lyricswellness/site`, served by the `lyricswellness-web` nginx container (`/root/lyricswellness/docker-compose.yml`) on the shared `easyengage_default` Docker network.
- **HTTPS and routing:** the existing `easyengage-caddy-1` container, through `/root/easyengage/infrastructure/proxy/sites/lyricswellness.caddy`. Caddy obtains and renews the Let's Encrypt certificate automatically. `www` and `http://` redirect to `https://lyricswellness.com`.
- **DNS (managed at Wix):** A record `lyricswellness.com` → `72.61.226.179`; CNAME `www` → `lyricswellness.com`.
