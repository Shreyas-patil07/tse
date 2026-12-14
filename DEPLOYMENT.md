# Deployment guide

## Vercel (primary target)

The repository is configured for static Astro deployment plus the Vercel Node.js function in `api/enquiry.ts`.

| Setting | Value |
| --- | --- |
| Framework preset | Astro |
| Root directory | `./` |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js version | 24.x |
| Production branch | `main` |

Import the GitHub repository `Shreyas-patil07/tse` or use its existing Vercel Git connection. Every push to `main` should trigger a production deployment.

### Vercel environment variables

Set these in Project → Settings → Environment Variables. Apply public build variables to Production, Preview and Development as appropriate. Store private values as encrypted secrets; never prefix private keys with `PUBLIC_`.

| Name | Scope | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | Build-time | Canonical site origin. Initial Vercel default: `https://tse-agency-pr-ee53.vercel.app`. Replace with the final custom domain when attached. |
| `PUBLIC_WHATSAPP_NUMBER` | Build-time | WhatsApp number in international digits, no spaces or plus sign. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Build-time | Public Cloudflare Turnstile site key; required to enable the enquiry form. |
| `TURNSTILE_SECRET_KEY` | Runtime secret | Server-side Turnstile verification. |
| `RESEND_API_KEY` | Runtime secret | Resend email API key. |
| `ENQUIRY_TO_EMAIL` | Runtime | Destination inbox for enquiries. |
| `ENQUIRY_FROM_EMAIL` | Runtime | Verified sender address in Resend. |
| `TURNSTILE_ALLOWED_HOSTNAMES` | Runtime, optional | Comma-separated hostnames accepted by Turnstile verification. |

Optional values retained from the source project: `PUBLIC_CF_WEB_ANALYTICS_TOKEN`, `PUBLIC_GOOGLE_SITE_VERIFICATION` and `PUBLIC_BING_SITE_VERIFICATION`.

Create Turnstile configuration for the production domain and the Vercel preview hostnames you intend to test. Configure the site key and secret as a matching pair. Redeploy after adding or changing `PUBLIC_TURNSTILE_SITE_KEY` or `PUBLIC_SITE_URL`.

### Enquiry function behaviour

- Endpoint: `POST /api/enquiry`.
- Validates name, email and message length.
- Uses a hidden honeypot field.
- Verifies Turnstile server-side and optionally enforces an allowed-hostname list.
- Sends an email using Resend.
- Does not persist enquiries to a database on Vercel. Use an external database if durable storage is required.

Test the form only after the four required private/runtime values and the public Turnstile site key are configured.

## Cloudflare Pages (original deployment target)

The original Cloudflare implementation remains in the repository.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | 24 or newer |

Cloudflare Pages uses `functions/api/enquiry.ts`, the `DB` D1 binding and the schema in `migrations/`. Configure the D1 binding, Turnstile and Resend variables separately in Cloudflare Pages. The Vercel function in `api/enquiry.ts` is not used by Cloudflare Pages.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Use `.dev.vars.example` as the template for Cloudflare Pages Function secrets. Do not commit populated `.env` or `.dev.vars` files.

## Post-deployment checks

- Confirm the homepage and every static route return successfully.
- Verify `/robots.txt`, `/sitemap-index.xml`, the favicon and `/brand/tse-agency-og.jpg`.
- Inspect page source for the canonical URL, `og:image` and Twitter card metadata.
- Confirm the OG image URL responds with HTTP 200 and `Content-Type: image/jpeg`.
- Submit a valid and invalid enquiry to test validation and anti-bot handling.
- Confirm Resend receives the notification and that replies go to the submitted email address.
- Test keyboard navigation, mobile navigation, form status messages and reduced-motion behaviour.
