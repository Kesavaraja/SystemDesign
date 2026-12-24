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

## Run with Docker

You need [Docker](https://docs.docker.com/get-docker/), and nothing else.

From this folder:

```bash
docker compose up -d --build
```

Open http://localhost:8080. The first build downloads the build tools, so it takes a while.

- Stop it: `docker compose down`
- Use another port: `PORT=9000 docker compose up -d`

Your progress is saved in your browser, not in the container, so removing the container does not delete it. It belongs to the exact address, so changing the port starts you fresh. To move your evaluation results, download a backup at `/evaluate/history` and restore it at the new address.

The container only accepts connections from your own computer. Browsers turn off features that the app needs on plain `http://` addresses other than localhost, so put it behind HTTPS if you want to share one copy over a network.

### Give it to someone without the source

Make one file for each processor type: `amd64` for most Windows and Linux PCs, `arm64` for Apple Silicon Macs.

```bash
docker buildx build --platform linux/amd64 -t design-ladder --load . && docker save design-ladder | gzip > design-ladder-amd64.tar.gz
```

```bash
docker buildx build --platform linux/arm64 -t design-ladder --load . && docker save design-ladder | gzip > design-ladder-arm64.tar.gz
```

They need only Docker and that file:

```bash
docker load -i design-ladder-amd64.tar.gz
docker run -d --name design-ladder -p 127.0.0.1:8080:8080 --memory 32m design-ladder
```

## Using the AI tutor

1. Get an API key at [console.anthropic.com](https://console.anthropic.com).
2. Visit `/tutor` or `/settings`.
3. Paste the key. It's saved to `localStorage` on your device only. It is sent directly to `api.anthropic.com` and nowhere else — there is no server in between.

Delete the key any time from `/settings`.

## Evaluating yourself

`/evaluate` finds your strengths and weak spots. It needs no API key.

1. Take the 20-question diagnostic (two questions in each of ten skill areas). Say whether you were confident or guessing.
2. Read the report: strengths, weak spots, and the lessons to read first.
3. Practise a weak area, test yourself at the end of a lesson, or review your mistakes as flashcards (`/flash?source=mistake`).
4. Make a study plan at `/evaluate/plan`. Enter your interview date and minutes per day. Update it when you fall behind.
5. Write a full design. You can use a 45-minute clock and draw a diagram. When you mark it, every Covered or Partly needs the sentence that proves it.
6. See your scores over time at `/evaluate/history`.

If you have added an API key in Settings, you can also ask an AI for a second opinion on a design. It never changes your marks or score.

How scoring works (`src/evaluate/engine.ts`):

- Only your latest answer to each question counts.
- A hard question earns more when right, and an easy one costs more when wrong. A lucky guess earns 60%.
- Missed questions return after 1 day, guesses after 3, and confident correct answers after 14.
- Under 50% is weak and 75% or more is strong. Fewer than four results is marked as an early read.

Results live in `localStorage`. Download a backup from `/evaluate/history`.

To add questions, edit the area's file in `src/evaluate/bank/`. List the right option first: the app shuffles them. Every topic needs at least two questions. A new topic must be listed in `src/evaluate/areas.ts`, and a new interview question needs one `rubricSkills` entry per rubric item. Then run `npm run check:content` and `npm test`.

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
- **GitHub Pages:** push to `main` triggers [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml), which builds with the Pages `base_path` (`VITE_BASE`), copies `dist/index.html` to `dist/404.html` for client-side routes, and deploys `dist/`. In repository **Settings → Pages**, set **Source** to **GitHub Actions**.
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
