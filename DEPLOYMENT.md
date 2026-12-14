# Deployment checklist

## Cloudflare Pages

- Framework preset: Astro (or None).
- Build command: `npm run build`.
- Build output: `dist`.
- Node: 24 LTS or newer.
- Production branch: `main`.
- Confirm preview deployments are enabled.

## Local development

- Copy `.env.example` to `.env` for public build-time settings.
- Copy `.dev.vars.example` to `.dev.vars` for local Pages Function secrets.
- Keep populated environment files out of Git.
- `astro dev` serves the static site only. Use Wrangler Pages to test the `/api/enquiry` Pages Function locally.

## D1

1. Create `tse-enquiries` in D1.
2. Bind it as `DB` in both Production and Preview.
3. Run `npx wrangler d1 migrations apply tse-enquiries --remote`.
4. Check the `enquiries` table and its `notification_status` index.

## Turnstile and Resend

- Create Turnstile site keys for the production and preview hostnames.
- Set `PUBLIC_TURNSTILE_SITE_KEY` at build time.
- Set `TURNSTILE_SECRET_KEY` as a secret.
- Verify the sender domain in Resend and set `RESEND_API_KEY` as a secret.
- Set `ENQUIRY_TO_EMAIL` and `ENQUIRY_FROM_EMAIL`.
- Optionally set `TURNSTILE_ALLOWED_HOSTNAMES` to exact allowed hostnames.

## Verify after deployment

- Submit a test enquiry and confirm both D1 storage and email delivery.
- Test invalid email, short message, missing Turnstile token and honeypot handling.
- Check canonical URL, `sitemap-index.xml`, `robots.txt`, OG image and favicon variants.
- Inspect CSP and response headers in browser developer tools.
- Confirm WhatsApp click-to-chat opens the intended business number.
- Confirm Cloudflare Web Analytics, Search Console and Bing Webmaster ownership.
