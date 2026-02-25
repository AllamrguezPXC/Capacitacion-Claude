# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run setup        # First-time setup: install deps, generate Prisma client, run migrations
npm run dev          # Start dev server (Turbopack)
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run all tests with Vitest
npm run db:reset     # Reset the SQLite database
```

Run a single test file:
```bash
npx vitest run src/components/chat/__tests__/ChatInterface.test.tsx
```

## Environment

Copy `.env` and set `ANTHROPIC_API_KEY`. If omitted, the app uses a mock provider that returns static components.

## Architecture

**UIGen** is an AI-powered React component generator with live preview. Users describe a component in chat; Claude generates files into an in-memory virtual file system; a Monaco Editor and iframe preview render the result in real time.

### Key flows

**Component generation (`src/app/api/chat/route.ts`)**
- Receives chat messages and the current virtual file system state
- Calls Claude via Vercel AI SDK (`ai`) with tool calling enabled
- Tools (`src/lib/tools/`) perform `file-manager` (create/overwrite files) and `str-replace` (patch existing files) operations
- Streams the response back as a `DataStreamResponse`
- Every generated project must have `/App.jsx` as its entrypoint; internal imports use the `@/` alias

**Virtual file system (`src/lib/file-system.ts`, `src/lib/contexts/file-system-context.tsx`)**
- Pure in-memory `VirtualFileSystem` class — nothing is written to disk
- Serialized to JSON and stored in the `Project.data` column in SQLite
- Anonymous users lose state on refresh; authenticated users persist projects

**Authentication (`src/lib/auth.ts`, `src/middleware.ts`)**
- JWT sessions via `jose`, stored as httpOnly cookies (7-day expiry)
- Middleware protects `/api/projects` and `/api/filesystem` routes (returns 401 otherwise)
- Passwords hashed with `bcrypt`

**Preview (`src/components/preview/PreviewFrame.tsx`)**
- Renders the virtual filesystem into an isolated `<iframe>`
- Babel Standalone (`node-compat.cjs` shims the Node globals that `@babel/standalone` needs) compiles JSX at runtime

### Database

The database schema is defined in `prisma/schema.prisma` — reference it whenever you need to understand the structure of data stored in the database.

Prisma + SQLite (`prisma/dev.db`). Two models:
- `User` — email/password accounts
- `Project` — stores `messages` (JSON array) and `data` (JSON-serialised virtual filesystem), nullable `userId` for anonymous projects

After modifying `prisma/schema.prisma`, run:
```bash
npx prisma migrate dev
npx prisma generate
```
The generated client lives in `src/generated/prisma/`.

### State management

React Context only — no external store:
- `chat-context.tsx` — messages, streaming state
- `file-system-context.tsx` — virtual filesystem, selected file

### UI

Tailwind CSS v4, shadcn/ui (new-york style), Radix UI primitives, Monaco Editor for code, `react-resizable-panels` for the split-pane layout.

### Testing

Vitest + Testing Library + jsdom. Test files live next to the code they test in `__tests__/` subdirectories.

## Code style

Use comments sparingly. Only comment complex code.
