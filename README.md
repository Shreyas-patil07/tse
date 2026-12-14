# TSE Agency Website

A static-first business and technology consultancy website built with **Astro 6**, **TypeScript** and **Tailwind CSS v4**. This repository is configured for **Vercel** deployment and retains the original Cloudflare Pages setup.

## Technology stack

The site is intentionally static-first. Astro renders the pages to HTML at build time; TypeScript is used for application, content and endpoint code. Browser-side behaviour is implemented with small native DOM scripts and CSS rather than a client-side application framework.

### Core platform

| Layer | Technology | Purpose |
| --- | --- | --- |
| Site framework | **Astro 6** (`^6.3.0`) | File-based routing, layouts, components, content collections and static site generation. |
| Language | **TypeScript** (`^5.8.0`) | Typed component logic, configuration, content schemas and serverless API code. |
| Runtime | **Node.js 24.x** | Local development, dependency installation, build scripts and Vercel Functions. |
| Package manager | **npm** | Dependency installation and project scripts. |
| Build tool | **Vite 7** (`^7.3.5`, pinned through the npm override) | Development server, module resolution and production asset bundling. |
| Rendering strategy | **Astro static output** | Pages are prerendered into static HTML and assets in `dist/`; the enquiry endpoint runs separately as a serverless function. |
| Module format | **ES modules** | The project uses `"type": "module"` and ESM configuration/scripts. |

### Frontend and styling

| Layer | Technology | Purpose |
| --- | --- | --- |
| CSS framework | **Tailwind CSS 4** (`^4.1.0`) | Utility-based styling, integrated through `@tailwindcss/vite`. |
| Site styling | **Custom CSS** in `src/styles/global.css` | Design tokens, typography, page layouts, responsive behaviour, component styling and interaction states. |
| Astro components | **.astro components** | Shared page structure, layouts, navigation, footer, forms and content presentation. |
| Browser interaction | **Native JavaScript / DOM APIs** | Focused interactions such as navigation and enquiry-form submission without shipping a large client framework. |
| Icons and illustration | **Inline SVG and repository SVG assets** | Scalable brand marks, interface icons and the workflow illustration. |
| Display typography | **Fraunces Variable** via `@fontsource-variable/fraunces` (`^5.2.6`) | Self-hosted WOFF2 variable font, preloaded by the shared layout. |
| Body typography | **System UI font stack** | Native system fonts for readable interface and body text. |
| Motion | **CSS transitions and animations** | Interface motion is handled in CSS, with reduced-motion handling in the stylesheet. |

There is no React, Next.js, Vue, Svelte, client-side router, component library or global state-management package in the current frontend.

### Content architecture

| Layer | Technology | Purpose |
| --- | --- | --- |
| Content system | **Astro Content Collections** | Typed, build-time content for insights, FAQs, case studies and team profiles. |
| Content format | **Markdown / MDX-compatible collection structure** | Editorial content is maintained alongside the source code in `src/content/`. |
| File discovery | **Astro glob loader** | Loads Markdown and MDX files from collection directories. |
| Schema validation | **Zod through `astro/zod`** | Validates collection frontmatter, required fields, defaults, dates and publication flags. |
| Draft control | **Collection-level `draft` fields** | Case studies and team profiles default to draft until approved; insights and FAQs have their own publication defaults. |

Current collections:

- **Insights:** title, description, category, publication date, reading time, featured/order and draft metadata.
- **FAQs:** question, answer, display order and draft metadata.
- **Case studies:** title, summary, optional client/industry/challenge/approach/outcome fields, services, year, order and draft state.
- **Team profiles:** name, role, biography, optional image, order and draft state.

### Assets, imagery and typography

| Layer | Technology | Purpose |
| --- | --- | --- |
| Image processing | **Sharp** (`^0.34.0`) | Generates raster favicon variants and the branded Open Graph JPEG. |
| Social preview source | **SVG template + brand-mark SVG** | Composes the 1200 × 630 social preview artwork before rasterization. |
| Social preview output | **Progressive JPEG** | Branded image for Open Graph and X/Twitter large-image cards. |
| Brand assets | **SVG, JPEG and generated PNG files** | Brand mark, compact icons, favicon and social preview assets stored under `public/`. |
| Font delivery | **Self-hosted WOFF2** | Avoids a runtime dependency on an external font CDN. |

The `npm run generate:assets` script reads the source brand SVG, creates 16 × 16 and 32 × 32 favicons plus a 180 × 180 Apple touch icon, and writes the 1200 × 630 Open Graph JPEG to `public/brand/tse-agency-og.jpg`, the path used by the shared page metadata. The favicon PNG exports are generated during the build and excluded from Git.

### SEO and discoverability

| Technology / feature | Implementation |
| --- | --- |
| Canonical URLs | Shared metadata in `src/layouts/BaseLayout.astro`, using `PUBLIC_SITE_URL`. |
| XML sitemap | `@astrojs/sitemap` (`^3.6.0`) integrated through Astro configuration. |
| Robots policy | Static `public/robots.txt`. |
| Open Graph | Page title, description, canonical URL, JPEG image, dimensions, MIME type and image alt metadata. |
| X/Twitter cards | `summary_large_image` metadata with title, description and image alt. |
| Structured data | Reusable JSON-LD component and Organization schema. |
| Search verification | Optional Google Search Console and Bing Webmaster verification values from build-time environment variables. |

### Backend and form processing

The pages are static, but the contact form uses a serverless API route. The hosting platforms have separate adapters so each platform uses its native function runtime.

| Layer | Vercel implementation | Cloudflare implementation |
| --- | --- | --- |
| HTTP endpoint | `api/enquiry.ts` → `POST /api/enquiry` | `functions/api/enquiry.ts` → `POST /api/enquiry` |
| Runtime | Vercel Node.js Function | Cloudflare Pages Function |
| Bot protection | Cloudflare Turnstile server-side Siteverify | Cloudflare Turnstile server-side Siteverify |
| Email delivery | Resend REST API | Resend REST API |
| Persistence | **No database configured**; successful submissions are sent by email | Cloudflare D1 database |
| Schema | Not applicable | SQL migration in `migrations/0001_create_enquiries.sql` |

Both handlers validate and normalize user input, enforce field-length limits, check the honeypot, verify the Turnstile token and optionally validate its hostname. Email content is HTML-escaped, and the submitted email is used as the reply-to address.

**Important hosting difference:** Vercel currently delivers enquiries through Resend but does not persist them to D1. D1 persistence is available only in the retained Cloudflare Pages implementation. The two function adapters are not interchangeable.

### Security

- **Astro Content Security Policy:** configured in `astro.config.ts`, including default, form, image, font, script, connection and frame directives.
- **Response security headers:** configured in `vercel.json` for Vercel and `public/_headers` for Cloudflare Pages.
- **Turnstile:** server-side token verification protects enquiry submissions when the public site key and private secret are configured.
- **Input handling:** bounded field lengths, email validation, same-origin checks, honeypot detection and escaped email content.
- **Secret handling:** private runtime keys are read from server environment variables; only public build-time settings use the `PUBLIC_*` prefix.
- **Transport security:** HTTPS and HSTS response-header configuration.
- **No exposed credentials:** populated `.env` and `.dev.vars` files are excluded from version control.

### Hosting and deployment

| Platform | Technology | Responsibility |
| --- | --- | --- |
| Primary target | **Vercel** | Hosts the generated Astro site and the Node.js enquiry function. |
| Static output | `dist/` | Build output served by the hosting platform. |
| Git integration | GitHub repository `Shreyas-patil07/tse` | Deployments are triggered from the `main` production branch; other branches can be used for previews. |
| Vercel configuration | `vercel.json` | Framework/build/output configuration and security response headers. |
| Retained alternative | **Cloudflare Pages + Wrangler 4** (`^4.0.0`) | Keeps the original Pages deployment configuration and Pages Function support. |
| Database on Cloudflare | **D1** | Stores enquiries for the Cloudflare Pages adapter. |

### Quality checks and developer tooling

| Tool | Version / configuration | Purpose |
| --- | --- | --- |
| Astro diagnostics | `@astrojs/check` (`^0.9.4`) | Astro component and TypeScript diagnostics through `npm run check`. |
| TypeScript | `^5.8.0` | Strict Astro TypeScript configuration with the `@/*` alias mapped to `src/*`. |
| Node type definitions | `@types/node` (`^22.0.0`) | Type information for Node.js APIs used by scripts and configuration. |
| Lighthouse CI | `@lhci/cli` (`^0.15.1`) | Repeated Lighthouse audits against the local production preview. |
| Lighthouse configuration | `lighthouserc.cjs` | Desktop audit settings and performance, accessibility, best-practice and SEO thresholds. |
| Cloudflare tooling | Wrangler (`^4.0.0`) | Retained for Pages Function and D1 workflows. |

The Lighthouse configuration defines target scores of 90 for Performance and 95 for Accessibility, Best Practices and SEO, plus budgets for FCP, LCP, CLS and Total Blocking Time. These are CI thresholds, not claims of measured production scores.

### Key dependencies

**Runtime dependencies**
- `astro` — site framework and static renderer.
- `@astrojs/sitemap` — sitemap generation.
- `@fontsource-variable/fraunces` — self-hosted variable font.

**Development and build dependencies**
- `typescript` and `@types/node` — static typing.
- `@astrojs/check` — Astro diagnostics.
- `tailwindcss` and `@tailwindcss/vite` — styling and Vite integration.
- `sharp` — image and icon generation.
- `@lhci/cli` — Lighthouse CI.
- `wrangler` — retained Cloudflare development and deployment tooling.

No runtime React, Next.js, database ORM, UI component system or CSS-in-JS framework is included.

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
