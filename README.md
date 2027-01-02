# Aathi Sathguru M | Developer portfolio

A personal portfolio built with React and TypeScript. It presents five software projects, technical skills, education, hackathon experience and professional credentials alongside public LeetCode activity.

## Features

- Responsive navigation, keyboard controls and reduced-motion support
- Individual project case studies with proposed architecture diagrams
- Certificate and badge previews with zoom and original file downloads
- LeetCode activity calendar with year selection, daily counts and streaks
- Contact form with email and phone shortcuts
- Build-generated page metadata, canonical links and sitemap for a configured public site

## Technology stack

| Area | Tools |
| --- | --- |
| Interface | React, TypeScript, React Router, Tailwind CSS, Framer Motion, Lucide |
| Build and testing | Vite, Node.js, npm, Playwright |
| Hosting and integrations | Netlify Functions, LeetCode GraphQL, Formspree |

## Project structure

~~~text
src/                     React components, styles, icons and activity calculations
  data.ts                Profile, projects, credentials, education and skills
public/                  Portrait, favicon, sharing image, robots file and SPA fallback
  Certificate_images/    Original certificates and badges
netlify/
  functions/leetcode.ts  HTTP handler for activity requests
  lib/leetcode.ts        Shared upstream query, validation and cache
netlify.toml             Build, function and response header settings
vite.config.ts           Local development and preview API middleware
seo.mjs                  Static case-study pages and search metadata
test.mjs                 Browser and asset checks
configured.test.mjs      Contact form integration tests
coding.test.mjs          Activity tests and live comparison
~~~

## Local installation

Use Node.js 24 and npm. The minimum supported Node.js version is 22.18.

~~~sh
git clone https://github.com/aathisathguru/Portfolio.git
cd Portfolio
npm ci
npm run dev
~~~

Open the local address printed by Vite. Both the development and preview servers provide the activity endpoint.

## Environment variables

For local overrides, copy `.env.example` to `.env.local`. Keep the local file out of version control. Both settings are public build inputs. Never put a secret or private key in a `VITE_` variable.

| Variable | Purpose |
| --- | --- |
| `VITE_SITE_URL` | Public HTTPS origin for canonical links, sharing metadata and sitemap generation. Leave blank to use Netlify's `URL` during builds. |
| `VITE_FORMSPREE_FORM_ID` | Public Formspree form ID or full HTTPS form endpoint. Leave blank to use the email draft fallback. |

Restart Vite after changing local settings. Rebuild to apply production changes.

## Available commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite with the local activity API |
| `npm run typecheck` | Check TypeScript without emitting files |
| `npm run build` | Type-check, build to `dist/` and generate page metadata |
| `npm run preview` | Serve the existing production build locally |
| `npm test` | Run browser, contact form and activity regressions with isolated service responses |
| `npm run test:live` | Compare the activity handler and rendered calendar against a separate live LeetCode query |

Build before running either test command. Playwright uses installed Microsoft Edge by default. To use installed Chrome in PowerShell, run `$env:BROWSER_CHANNEL = 'chrome'` in the same terminal. The live comparison requires outbound HTTPS access to LeetCode.

## LeetCode integration

The activity card reads `GET /api/leetcode?year=0` for the past twelve months or a supported four-digit year for a calendar year. The handler retrieves public data for [aathi_sathguru_](https://leetcode.com/u/aathi_sathguru_/) without login cookies. Vite and Netlify share the same validation and caching code.

Solved counts and total submissions are lifetime figures. The heatmap, active days and longest streak use UTC dates in the selected period. The last successful synchronization is shown in Indian Standard Time.

Each warm server instance caches a snapshot for up to five minutes. The visible page refreshes at expiry and checks again when focus returns. Manual refresh bypasses the snapshot, subject to a 30-second cooldown. During an outage the page labels saved data as cached or offers a retry.

## Formspree integration

Create a form in Formspree, verify the recipient and set `VITE_FORMSPREE_FORM_ID`. The form validates the name, email and message, includes a honeypot and preserves input after a failed request. Without a form ID, visitors can open a prefilled draft in their email app. Automated form tests intercept requests and do not send email.

## Netlify deployment

1. Import this GitHub repository into Netlify and select `main` as the production branch.
2. Keep the project root as the base directory. The included `netlify.toml` sets Node.js 24, build command `npm run build`, publish directory `dist` and functions directory `netlify/functions`.
3. Configure the public environment variables in Netlify. Production builds need a valid HTTPS origin from `VITE_SITE_URL` or Netlify's `URL`.
4. Deploy from the repository so Netlify includes the serverless function. A static upload of `dist/` alone omits the activity API.
5. Verify a direct case-study reload, certificate downloads, sitemap, canonical URLs and JSON from `/api/leetcode?year=0`. Confirm contact delivery in the recipient inbox.

`netlify.toml` excludes only `VITE_SITE_URL` from secret scanning because the public site origin is intentionally included in the résumé and SEO metadata. Secret scanning remains enabled for other variables.

## Credits

Project references include [Phoenix AI](https://github.com/AAKAS-07/phoenix-ai), [EchoCalc](https://github.com/aathisathguru/EchoCalc), [AIMDS](https://github.com/aathisathguru/AIMDS) and [StockMaster](https://github.com/aathisathguru/Oodo).

Local icons include [Simple Icons](https://github.com/simple-icons/simple-icons) (CC0) and a [LobeHub](https://github.com/lobehub/lobe-icons) mark with its MIT notice in `src/skillPaths.ts`. Brand marks belong to their respective owners. Space Grotesk, Inter and JetBrains Mono load through Google Fonts with system fallbacks.

## Author

[Aathi Sathguru M](https://github.com/aathisathguru)
