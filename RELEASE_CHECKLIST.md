# Release Checklist

## 1. Source and automated gates

- Working tree contains only reviewed release changes.
- Run `npm ci` from the committed lockfile.
- Run `npm run check` successfully.
- Confirm the Playwright desktop/mobile journeys ran as part of the gate and did not reuse a stale
  preview server.
- Confirm the audit includes development/build dependencies and reports no high/critical advisory.
- Confirm coverage remains above the enforced thresholds.
- Confirm GitHub Actions passes for the exact revision being released.

## 2. Deployment validation

- GitHub Pages: confirm `homepage`, canonical URL, Pages source, and custom-domain/DNS ownership.
- Docker: run `docker compose -f compose/docker-compose.yml config` and build the image.
- If the compatibility Compose file is used, validate it separately.
- Confirm base-image digest changes were reviewed.
- Confirm no private value is stored in `VITE_*`, source, Compose labels, or build arguments.

## 3. Browser smoke checks

- No runtime console errors on initial load or scrolling.
- Direct deep links such as `/#ecosystem`, `/#experience`, and `/#certifications` land on stable targets.
- Nav active state follows scrolling; mobile menu opens, navigates, and closes.
- EN/PL updates visible copy and document language.
- Light/dark theme toggles and persists without removing unrelated body classes.
- CV downloads from `/Bartosz_Litwa_CV.pdf`.
- Project, certification, social, and ecosystem links use a currently verified HTTPS destination.
- Products without a confirmed public URL render an honest development state without a broken link.
- Remote icons/badges and Umami failures degrade safely.

## 4. SEO, caching, and security headers

- `robots.txt`, `sitemap.xml`, manifest, canonical, Open Graph image, and JSON-LD match the current
  company/product narrative without asserting unverified pricing, availability, or maturity.
- `/pl/` returns the Polish page with its own canonical, and `/llms.txt` lists the current products.
- After a content change, `npm run indexnow` is accepted once the release is live.
- HTTP permanently redirects to HTTPS.
- HTTPS returns HSTS, CSP, clickjacking, MIME-sniffing, referrer, and permissions headers.
- `index.html` is not cached; fingerprinted JS/CSS/WebP assets are immutable.
- Unknown SPA navigation behaves as intended and missing static assets return an error.

## 5. Release and observe

- Deploy using one authoritative path from `DEPLOYMENT.md`.
- Record the source revision and immutable image/deployment revision.
- Verify `https://litwa.dev` from an external network and a mobile viewport.
- Check container/edge logs and analytics ingestion for unexpected failures.
- Keep the prior known-good revision available until verification completes.
