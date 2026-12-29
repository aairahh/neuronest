# NeuroNest

An AI home-therapy app for children aged 2 to 6 with developmental delays. It turns therapy guidance into a short daily plan that a parent can follow at home.

**Live app:** https://bright-start-helper-hqz8.vercel.app

## The problem

Many families leave a therapy clinic without a clear plan for the rest of the week. Parents want to help, but are not sure what to do each day.

## How it works

```mermaid
flowchart LR
    A[Parent enters the child's profile] --> B[AI matches it to therapy guidance]
    B --> C[Daily plan is created]
    C --> D[Parent follows video demos]
    D --> E[Progress is tracked]
```

Each plan is built from retrieved therapy guidance.

## My role

I founded NeuroNest and lead it in a team of two with Neeraj Parekh.

- Built app screens
- Wrote the AI prompts and the retrieval setup
- Led product decisions, parent and therapist research, and the pilot

## Status

- In pilot, with 20 users onboarded
- Letters of intent from 3 therapists
- Selected to present at IIT Delhi and IIT Roorkee

## Built with

- Next.js 16, React 19, TypeScript and Tailwind CSS 4
- Accessible shadcn/ui primitives with NeuroNest theme tokens
- Lottie and sprite animation players with sensory palette profiles, calm motion and reduced-motion support
- Brand artwork, app icons, typography and animation assets

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Production build:

```bash
npm run build
npm start
```

## Project structure

- `src/app/` — app layout, theme tokens and entry page
- `src/components/showcase.tsx` — interactive UI and animation showcase
- `src/components/ui/` — shared interface primitives
- `src/components/kidmode/lottie-player.tsx` — `LottiePlayer` and `SpritePlayer`
- `src/lib/animation.ts` — manifest loader, palette patching and motion constants
- `public/animations/` — animation manifest, Lottie JSON files and sprite sheets
- `public/previews/` — old vs new animation remake comparison renders
- `public/fonts/`, `public/logo.svg`, app icons — brand assets

## Limits

- Not clinically validated. It supports a therapist's plan and does not replace one.
- No data about any child or family is stored here.

© 2026 NeuroNest. All rights reserved.
