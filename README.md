# TSE Agency Website

The TSE Agency website is a static-first business and technology consultancy site built with Astro and deployed on Cloudflare Pages.

## Technology

- **Astro 6 + TypeScript** with static output.
- **Tailwind CSS v4** through `@tailwindcss/vite`, with custom CSS for the site-specific layouts and components.
- **Astro Content Collections** for insights, FAQs, case studies and team profiles. Draft case studies and team profiles remain unpublished until approved.
- **Typography:** self-hosted variable Fraunces for serif display typography and system UI for body copy. The font license is included at `licenses/Fraunces-OFL.txt`.
- **Brand assets:** the primary TSE brand-mark SVG is used in the site header and footer, with separate agency labeling and compact icon assets in `public/brand/`.
- **Images:** Astro's image pipeline creates responsive AVIF/WebP variants with explicit dimensions and priority loading for the hero.
- **Social preview:** `scripts/tse-og-template.svg` defines the 1200 × 630 branded composition. The asset pipeline recolours and rasterizes the primary brand-mark SVG, composites it into the centred brand lockup, centres the agency titles and main headline, and generates `public/og/tse-agency.jpg` on every production build. Sharp performs the composition; Satori and React are not required.
- **Motion:** CSS transitions with reduced-motion support.
- **SEO:** canonical URLs, sitemap, robots rules, Open Graph/Twitter metadata and reusable JSON-LD.
- **Security:** Astro Content Security Policy, Cloudflare response headers and server-side form validation.
- **Hosting:** Cloudflare Pages with production and preview deployments.
- **Quality checks:** Astro type/content checks, production builds and Lighthouse CI configuration.

## Site pages

| Route | Purpose |
| --- | --- |
| `/` | Homepage and service discovery |
| `/services` | Business strategy, technology and product solutions, brand and growth, and automation |
| `/approach` | Delivery process, engagement stages and working principles |
| `/work` | Approved case studies |
| `/work/[slug]` | Individual case study |
| `/insights` | Articles and perspectives |
| `/insights/[slug]` | Individual article |
| `/about` | Agency point of view and principles |
| `/contact` | Enquiry form and contact information |
| `/privacy-policy` | Privacy policy |
| `/terms` | Terms of engagement |
| `/security` | Security standards |

The Services navigation contains links to the full overview and the four service sections. Case studies and team profiles are rendered only when approved content is published. The site does not invent client results, identities, prices or service commitments.

## Project structure

```text
.
├── functions/
│   └── api/enquiry.ts       # Cloudflare Pages enquiry endpoint
├── licenses/                # Third-party font license
├── migrations/              # D1 schema migrations
├── public/
│   ├── brand/               # TSE brand assets
│   ├── og/                  # Generated social preview JPEG
│   ├── _headers             # Cloudflare response headers
│   └── robots.txt
├── scripts/
│   ├── generate-assets.mjs  # Favicon and OG image generation
│   └── tse-og-template.svg  # Social preview layout and copy
├── src/
│   ├── components/          # Shared site components
│   ├── config/              # Site and content configuration
│   ├── content/             # Markdown content collections
│   ├── layouts/             # Shared page layouts
│   ├── pages/               # Astro routes
│   └── styles/              # Global styles
├── .dev.vars.example
├── .env.example
├── astro.config.ts
├── DEPLOYMENT.md
├── lighthouserc.cjs
├── package.json
└── wrangler.toml
```

## Requirements

- Node.js 24 or newer.
- npm.
- A Cloudflare account for Pages, D1 and Turnstile configuration.
- A Resend account and verified sender domain for enquiry notifications.

## Local development

Install dependencies and create local environment files:

```bash
npm install
cp .env.example .env
cp .dev.vars.example .dev.vars
```

Start the Astro development server:

```bash
npm run dev
```

Open `http://localhost:4321`.

Astro's development server serves the site but does not execute the Cloudflare Pages Function. To test the enquiry endpoint locally, build the site and run it through Wrangler Pages:

```bash
npm run build
npx wrangler pages dev dist --d1 DB=<DATABASE_ID>
```

Populate `.env` and `.dev.vars` with local values as needed. Do not commit populated environment files or expose runtime secrets through `PUBLIC_*` variables.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Astro development server |
| `npm run check` | Run Astro and TypeScript diagnostics |
| `npm run generate:assets` | Generate favicon, touch icon and branded social preview assets |
| `npm run build` | Generate assets and build the production site into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lhci` | Run the configured Lighthouse CI audit |

## Cloudflare Pages deployment

Connect the Git repository to Cloudflare Pages with these build settings:

| Setting | Value |
| --- | --- |
| Framework preset | Astro (or None) |
| Production branch | `main` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | `24` or newer |

The repository's `wrangler.toml` declares the Pages output directory. Cloudflare Pages Git integration provides production and preview deployments. Preview responses receive `X-Robots-Tag: noindex` through `public/_headers`.

### D1 database

Create a D1 database and bind it as **`DB`** in both the Production and Preview environments:

```bash
npx wrangler d1 create tse-enquiries
npx wrangler d1 migrations apply tse-enquiries --remote
```

Apply the migration after creating the database. For local Pages Function development, pass the database ID through the Wrangler `--d1` binding shown above.

### Runtime variables and secrets

Configure these in Cloudflare Pages → Settings → Variables and Secrets for both environments where applicable.

| Name | Type | Purpose |
| --- | --- | --- |
| `TURNSTILE_SECRET_KEY` | Secret | Server-side Turnstile verification |
| `RESEND_API_KEY` | Secret | Resend email API |
| `ENQUIRY_TO_EMAIL` | Variable | Destination for enquiry notifications |
| `ENQUIRY_FROM_EMAIL` | Variable | Verified sender address in Resend |
| `TURNSTILE_ALLOWED_HOSTNAMES` | Variable | Optional comma-separated hostname allow-list |

The D1 binding must be named `DB`. For local Pages Function testing, use `.dev.vars` for private values.

### Build-time public values

Set these in the Cloudflare Pages build environment:

| Name | Purpose |
| --- | --- |
| `PUBLIC_SITE_URL` | Canonical website origin; defaults to `https://tseagency.in` |
| `PUBLIC_WHATSAPP_NUMBER` | WhatsApp number in international digits, without spaces or `+` |
| `PUBLIC_TURNSTILE_SITE_KEY` | Public Turnstile key; required to enable the enquiry form |
| `PUBLIC_CF_WEB_ANALYTICS_TOKEN` | Optional Cloudflare Web Analytics token |
| `PUBLIC_GOOGLE_SITE_VERIFICATION` | Optional Search Console verification value |
| `PUBLIC_BING_SITE_VERIFICATION` | Optional Bing Webmaster verification value |

See `.env.example` and `.dev.vars.example` for the expected local variable names.

## Enquiry form flow

1. The browser validates the required fields and submits to `/api/enquiry`.
2. The Cloudflare Pages Function validates and normalises the submission; a honeypot field catches basic bot traffic.
3. The Function verifies the Turnstile token with Cloudflare and can enforce the configured hostname allow-list.
4. The enquiry is stored in D1 with its notification status.
5. Resend sends an email notification. D1 records whether the notification succeeded.

The form remains unavailable until `PUBLIC_TURNSTILE_SITE_KEY` is configured. The endpoint also requires the D1 binding and runtime secrets. Never place private values in `PUBLIC_*` variables.

## Content editing

- Add or update insight articles in `src/content/insights/`.
- Add FAQs in `src/content/faqs/`.
- Add case studies in `src/content/case-studies/`. Keep `draft: true` until the client has approved publication and the outcomes have been verified.
- Add team profiles in `src/content/team/`. Publish only after the person approves their identity, role, biography and photograph.
- Keystatic is not part of the current stack. Introduce a CMS only if non-developers need to maintain content.

## Lighthouse budgets

The Lighthouse CI configuration in `lighthouserc.cjs` uses the desktop preset and three runs. Its initial assertion thresholds are:

| Metric | Budget |
| --- | ---: |
| Performance | ≥ 90 |
| Accessibility | ≥ 95 |
| Best Practices | ≥ 95 |
| SEO | ≥ 95 |
| First Contentful Paint | ≤ 1.8 s |
| Largest Contentful Paint | ≤ 2.5 s |
| Cumulative Layout Shift | ≤ 0.10 |
| Total Blocking Time | ≤ 200 ms |

These are CI targets, not measured production results. Validate them on representative devices and real deployment conditions.

## Pre-launch checklist

- Configure the production and preview D1 bindings and apply migrations.
- Configure Turnstile site/secret keys and allowed hostnames.
- Verify the Resend sender domain and enquiry delivery.
- Confirm the WhatsApp number is registered and points to the intended business account.
- Review privacy, data-retention and enquiry-response wording before publishing.
- Verify the canonical domain, sitemap, robots rules, social preview, favicons, CSP and response headers.
- Test the contact form end-to-end on the deployed site.
- Add only approved case studies and team profiles.
