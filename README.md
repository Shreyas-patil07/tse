# TSE Agency Website

A static-first business and technology consultancy website built with **Astro 6**, **TypeScript** and **Tailwind CSS v4**. This repository is configured for **Vercel** deployment and retains the original Cloudflare Pages setup.

## Stack

- Astro 6 static output with TypeScript.
- Tailwind CSS v4 through the Vite plugin, plus custom site CSS.
- Astro Content Collections for insights, FAQs, case studies and team profiles.
- Self-hosted variable Fraunces display font and system UI body typography.
- SEO metadata, canonical URLs, sitemap, robots rules, Open Graph/Twitter previews and JSON-LD.
- Sharp asset generation for favicons and the branded 1200 × 630 JPEG.
- Vercel Node.js Function at `/api/enquiry` using Turnstile validation and Resend delivery.
- Original Cloudflare Pages Function, D1 migration and Wrangler configuration retained under `functions/`, `migrations/` and `wrangler.toml`.

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage |
| `/services` | Services overview |
| `/approach` | Delivery process |
| `/work` | Approved case studies |
| `/work/[slug]` | Case study detail |
| `/insights` | Articles and perspectives |
| `/insights/[slug]` | Article detail |
| `/about` | Agency information |
| `/contact` | Enquiry form |
| `/privacy-policy` | Privacy policy |
| `/terms` | Terms of engagement |
| `/security` | Security standards |

Case studies and team profiles are published only when approved content exists. The site does not invent client results, identities, prices or service commitments.

## Local development

Requirements: Node.js 24.x and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Run validation and a production build:

```bash
npm run check
npm run build
npm run preview
```

The static production output is written to `dist/`.

## Vercel deployment

The repository includes `vercel.json` and a Vercel Node.js function. Import `Shreyas-patil07/tse` into Vercel, or use the existing Git-linked project.

| Vercel setting | Value |
| --- | --- |
| Framework preset | Astro |
| Root directory | `./` |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js version | 24.x |
| Production branch | `main` |

Pushes to `main` trigger production deployments. Other branches can be used for preview deployments.

Set the environment variables from [DEPLOYMENT.md](./DEPLOYMENT.md) in the Vercel project's Production, Preview and Development environments. Redeploy after changing build-time `PUBLIC_*` values.

## Enquiry delivery

On Vercel, `api/enquiry.ts` handles `POST /api/enquiry`, validates the submitted fields, verifies Cloudflare Turnstile and sends the enquiry using Resend.

**Vercel submissions are delivered by email and are not stored in D1.** The original Cloudflare Pages endpoint in `functions/api/enquiry.ts` continues to support D1 persistence when deployed to Cloudflare Pages. The two hosting targets use separate serverless entry points.

The form remains disabled until `PUBLIC_TURNSTILE_SITE_KEY` is configured. The Vercel endpoint also requires the private Turnstile and Resend variables.

## Project structure

- `api/enquiry.ts` — Vercel enquiry endpoint.
- `functions/api/enquiry.ts` — Cloudflare Pages enquiry endpoint.
- `src/pages/` — Astro routes.
- `src/layouts/` — shared layouts and SEO metadata.
- `src/components/` — shared UI components.
- `src/config/` — site and content configuration.
- `src/content/` — Markdown content collections.
- `src/styles/` — global CSS.
- `public/brand/` — brand assets and committed OG JPEG.
- `scripts/` — favicon and OG image generation.
- `migrations/` — Cloudflare D1 schema.
- `wrangler.toml` — Cloudflare Pages configuration.
- `vercel.json` — Vercel build and response-header configuration.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Astro locally |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run generate:assets` | Generate favicon and OG exports |
| `npm run build` | Generate assets and build `dist/` |
| `npm run preview` | Preview the static production build |
| `npm run lhci` | Run Lighthouse CI |

See [DEPLOYMENT.md](./DEPLOYMENT.md) for environment configuration and deployment checks.
