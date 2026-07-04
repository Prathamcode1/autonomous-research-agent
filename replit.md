# Autonomous Research Agent

An app where you enter a topic and an AI agent searches the live web, reads through the results, and writes you a structured research report in real time.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm --filter @workspace/research-agent run dev` — run the web frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` (Postgres), `TAVILY_API_KEY` (web search), `GEMINI_API_KEY` (synthesis)

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5, streaming responses via Server-Sent Events (SSE)
- Web search: Tavily API (live, real-time web results)
- Synthesis: Google Gemini (`gemini-2.5-flash` via `@google/genai`)
- DB: PostgreSQL + Drizzle ORM (stores search history)
- Frontend: React + Vite, `react-markdown` for rendering reports
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — API contract (source of truth for request/response shapes)
- `artifacts/api-server/src/routes/research/index.ts` — research pipeline: Tavily search → Gemini synthesis → SSE streaming → DB save
- `artifacts/research-agent/src/pages/home.tsx` — main research entry page
- `artifacts/research-agent/src/pages/history.tsx`, `history-detail.tsx` — past runs list/detail
- `artifacts/research-agent/src/components/research-report.tsx` — markdown report renderer + download button
- `artifacts/research-agent/src/hooks/use-research.ts` — SSE client hook driving the streaming UI

## Architecture decisions

- Originally scoped in Python, but this workspace runs on a pnpm/TypeScript monorepo, so the backend and agent logic were built in TypeScript/Node instead (Express API + `@google/genai` + Tavily SDK). Behavior and output are equivalent to the original spec.
- Gemini was used for synthesis instead of OpenAI per explicit preference — no OpenAI key is configured or required.
- Progress updates stream to the browser over Server-Sent Events (a single long-lived HTTP response) rather than polling, so the UI can show live status ("Searching...", "Synthesizing...", etc.) as the agent works.
- Each completed run is saved to Postgres so past reports can be revisited or deleted without re-running the search.

## Product

- Enter any research topic or question.
- Watch live status updates as the agent searches the web, extracts source content, and synthesizes findings.
- Get a structured Markdown report: Key Points, Important Findings, Actionable Insights, and References (with source links).
- Download any report as a `.md` file.
- Browse, revisit, and delete past research runs from history.

## User preferences

- Use Gemini (not OpenAI) for AI synthesis.

## Gotchas

- Both `GEMINI_API_KEY` and `TAVILY_API_KEY` must be set for the pipeline to run; without them the research request will fail.
- After adding/changing env secrets, restart the `api-server` workflow for it to pick up the new values.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
