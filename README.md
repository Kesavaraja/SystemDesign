# Design Ladder

An opinionated webapp for learning **System Design**, **High-Level Design**, and **Low-Level Design** for engineering interviews. Every pattern comes with real-world pros, cons, and a link to the *next level down* — so you learn the "why" and the "exact how" together.

The entire curriculum compiles into a single downloadable **Book (PDF)** — the takeaway for 10/10 mastery offline.

> No accounts, no tracking, no backend. The AI tutor uses *your* Anthropic API key, stored only in your browser.

## Stack

- React 19 + Vite + TypeScript
- Tailwind CSS + MDX for content
- `@anthropic-ai/sdk` in the browser (BYO key)
- `@react-pdf/renderer` for the book
- `react-router-dom`, `zod`, `lucide-react`

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Using the AI tutor

1. Get an API key at [console.anthropic.com](https://console.anthropic.com).
2. Visit `/tutor` or `/settings`.
3. Paste the key. It's saved to `localStorage` on your device only. It is sent directly to `api.anthropic.com` and nowhere else — there is no server in between.

Delete the key any time from `/settings`.

## Downloading the book

Visit `/book` and click **Download the Book (PDF)**. The PDF is generated entirely in your browser from the MDX source files. A few seconds, and you have the whole curriculum offline.

## Authoring content

Content lives in `content/` as MDX files with YAML frontmatter.

```
content/
├─ sd/          # System Design topics
├─ hld/         # High-Level Design topics
├─ lld/         # Low-Level Design topics
└─ interview/   # Interview question bank
```

### A topic file

```mdx
---
slug: my-topic
title: My Topic
level: HLD                    # SD | HLD | LLD
tags: [messaging, async]
prerequisites: [some-sd-topic]
nextLevel:
  - lld/related-lld-topic
summary: One sentence that shows in the curriculum card.
---

## Section heading
Prose content, standard markdown.

<ProsCons
  pros={["First pro", "Second pro"]}
  cons={["First con"]}
  realWorld="A paragraph anchoring this in a real company's experience."
/>
```

The `<ProsCons>` component renders in the web UI **and** in the PDF book. Nothing else to wire up — the content loader globs every MDX file at build time.

### An interview question

```mdx
---
slug: design-something
title: Design Something
prompt: The one-paragraph problem statement given to the candidate.
summary: One line for the index card.
rubric:
  - What a strong answer covers
  - Pitfalls the candidate should flag
---

## Reference answer
...
```

Rubric items drive the AI tutor's "evaluate my answer" critique.

## Build & deploy

```bash
npm run build
```

Produces `dist/`. Deploy to any static host:

- **Vercel / Netlify / Cloudflare Pages:** connect the repo and point to `npm run build` + `dist`.
- **GitHub Pages:** upload `dist` as the site.
- **Your own server:** `nginx` serving `dist/` with the usual SPA fallback (`try_files $uri /index.html`).

No environment variables, no API keys baked in. The user's Anthropic key lives only in their browser.

## Project structure

```
src/
├─ main.tsx
├─ App.tsx
├─ routes/          # one file per route
├─ components/      # Layout, TutorChat, ProsCons, NextLevelLinks, ApiKeyGate, theme
├─ content/         # globs MDX, validates frontmatter, builds topic index
├─ llm/             # browser-side LLM client (Anthropic)
├─ book/            # PDF composition: parse MDX → render with @react-pdf/renderer
└─ types.ts
```

## Privacy

Everything stays on your device.

- No accounts.
- No analytics, no telemetry.
- No backend services.
- Your API key is in `localStorage` only; it is sent only to `api.anthropic.com` when you use the tutor.
- The book PDF is generated in your browser.
