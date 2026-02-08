# Copilot Instructions for AI Agents

## Product intent
This is a personal productivity web app intended for overseas users.
Clarity, simplicity, and fast iteration are prioritized over premature optimization.

## Project Overview
- This is a Next.js app (TypeScript) using the `/src/app` directory for main application code.
- Bootstrapped with `create-next-app` and follows the Next.js App Router structure.
- Main entry point: `src/app/page.tsx` (root page component).
- Global styles: `src/app/globals.css`.
- Shared logic: `src/app/lib/` (e.g., `quota.ts`, `storage.ts`).

## Architecture & Patterns
- Pages and layouts are defined in `src/app/` using Next.js conventions.
- Use React Server Components and Client Components as needed (see Next.js docs for distinctions).
- Utility modules live in `src/app/lib/` and should be imported for shared logic.
- Font optimization is handled via `next/font` (see README for details).

## Developer Workflows
- **Start dev server:** `npm run dev` (or `yarn dev`, `pnpm dev`, `bun dev`).
- **Build for production:** `npm run build`.
- **Preview production build:** `npm run start`.
- **Lint:** `npm run lint` (uses ESLint config in `eslint.config.mjs`).
- **Type-check:** `npm run type-check` (if configured in `package.json`).

## Conventions & Integration
- Use TypeScript for all source files in `src/app/`.
- Prefer functional components and hooks for React code.
- Store shared utilities in `src/app/lib/`.
- Static assets go in `public/`.
- Configuration files: `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`.
- Follow Next.js file-based routing and layout conventions.

## External Dependencies
- Next.js, React, TypeScript, ESLint, PostCSS (see `package.json` for full list).
- Geist font via `next/font`.

## Examples
- To add a new page: create a new file in `src/app/` (e.g., `src/app/about/page.tsx`).
- To add a shared utility: add to `src/app/lib/` and import where needed.

## Decision principles
Prefer simple, readable solutions over complex abstractions.
Avoid premature optimization unless clearly justified.

---
For more details, see `README.md` and Next.js documentation.
