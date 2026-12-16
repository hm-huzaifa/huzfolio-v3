# Huzfolio

Portfolio of Muhammad Huzaifa, Senior Full Stack Engineer. Live at https://huzfolio.indexthree.com.

Next.js 16 (App Router), React 19, Tailwind CSS v4, TypeScript. No animation library: motion is CSS plus one IntersectionObserver.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Checks:

```bash
npm run lint         # Biome
npm run typecheck
npm test             # node --test, no extra dependency
```

## Where things live

| What | Where |
|---|---|
| All copy: profile, experience, projects, case studies, skills, services | `content/*.ts` (typed in `content/types.ts`) |
| Home page sections | `app/page.tsx`, `components/` |
| Case study pages | `app/work/[slug]/page.tsx`, content in `content/projects.ts` |
| Inquiry flow (client) | `components/contact/InquiryFlow.tsx` |
| Inquiry API | `app/api/inquiry/route.ts`, `lib/inquiry/` |
| Security headers and CSP | `next.config.ts` |
| SEO | `app/layout.tsx` (metadata, JSON-LD), `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.png` |
| Audit and plan | `docs/audit/` |

To add case study images, put them in `public/work/` and add entries to `comparisons` or `gallery` for that study in `content/projects.ts`. Empty arrays render nothing.

The years-of-experience label is computed from `careerStart` in `content/profile.ts`, so it updates by itself.

## Inquiries

Submissions go to `POST /api/inquiry`. The route validates the request and delivers it to Telegram and email. It succeeds if either channel delivers. Nothing is stored. Configure it with the variables in `.env.example`; with no channel configured the API returns 503 and the form shows the direct email address instead.

Telegram setup:
1. Create a bot with @BotFather and copy its token.
2. Send the bot any message.
3. Open `https://api.telegram.org/bot<token>/getUpdates` and copy `message.chat.id`.
4. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` in Vercel (server-only, never `NEXT_PUBLIC_`).

## Deploy

Vercel. Set the environment variables from `.env.example`. Point `huzfolio.netlify.app` at the canonical host with a 301 (`_redirects`: `/* https://huzfolio.indexthree.com/:splat 301!`).
